import { useCallback, useEffect, useState } from 'react';
import { Appearance } from 'react-native';

import { getDb } from '@/db/client';
import { dbEvents } from '@/shared/events/dbEvents';
import { fetchExchangeRates } from '@/shared/utils/currency';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface AppSettings {
  currencySymbol: string;
  currencyDecimals: number;
  secondaryCurrencySymbol: string | null;
  secondaryCurrencyDecimals: number;
  exchangeRate: number;
  exchangeRateUpdatedAt: string | null;
  ratesMap: Record<string, number>;
  hideBalances: boolean;
  biometricLock: boolean;
  dailyReminder: boolean;
  dailyReminderTime: string;
  lastAccountId: string | null;
  themeMode: ThemeMode;
}

const INITIAL_SETTINGS: AppSettings = {
  currencySymbol: '$',
  currencyDecimals: 2,
  secondaryCurrencySymbol: null,
  secondaryCurrencyDecimals: 2,
  exchangeRate: 1,
  exchangeRateUpdatedAt: null,
  ratesMap: {},
  hideBalances: false,
  biometricLock: false,
  dailyReminder: false,
  dailyReminderTime: '21:00',
  lastAccountId: null,
  themeMode: 'system',
};

const AUTO_SYNC_INTERVAL_MS = 12 * 60 * 60 * 1000;
let syncInFlight: Promise<boolean> | null = null;

/**
 * Shared reactive hook for app_settings (primary & secondary currency, FX rate, balance masking, last wallet).
 */
export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  const [syncingRate, setSyncingRate] = useState(false);

  const reload = useCallback(async () => {
    const db = await getDb();
    const rows = await db.getAllAsync<{ key: string; value: string }>(
      'SELECT key, value FROM app_settings;',
    );
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const parsedDecimals = Number.parseInt(map.get('currency_decimals') ?? '2', 10);
    const parsedSecDecimals = Number.parseInt(map.get('secondary_currency_decimals') ?? '2', 10);
    const parsedRate = Number.parseFloat(map.get('exchange_rate') ?? '1');

    let ratesMap: Record<string, number> = {};
    const rawRates = map.get('exchange_rates_json');
    if (rawRates) {
      try {
        const parsed = JSON.parse(rawRates) as unknown;
        if (parsed && typeof parsed === 'object') {
          ratesMap = parsed as Record<string, number>;
        }
      } catch {
        ratesMap = {};
      }
    }

    const rawTheme = map.get('theme_mode');
    const themeMode: ThemeMode =
      rawTheme === 'light' || rawTheme === 'dark' ? rawTheme : 'system';

    const secSymbol = map.get('secondary_currency_symbol')?.trim() || null;

    setSettings({
      currencySymbol: map.get('currency_symbol') || '$',
      currencyDecimals: Number.isNaN(parsedDecimals) ? 2 : parsedDecimals,
      secondaryCurrencySymbol: secSymbol,
      secondaryCurrencyDecimals: Number.isNaN(parsedSecDecimals) ? 2 : parsedSecDecimals,
      exchangeRate: Number.isFinite(parsedRate) && parsedRate > 0 ? parsedRate : 1,
      exchangeRateUpdatedAt: map.get('exchange_rate_updated_at') ?? null,
      ratesMap,
      hideBalances: map.get('hide_balances') === '1',
      biometricLock: map.get('biometric_lock') === '1',
      dailyReminder: map.get('daily_reminder') === '1',
      dailyReminderTime: map.get('daily_reminder_time') || '21:00',
      lastAccountId: map.get('last_account_id') ?? null,
      themeMode,
    });
  }, []);

  useEffect(() => {
    void Promise.resolve().then(reload);
    return dbEvents.subscribe('settings', reload);
  }, [reload]);

  const updateSetting = useCallback(async (key: string, value: string) => {
    if (key === 'theme_mode') {
      Appearance.setColorScheme(value === 'light' || value === 'dark' ? value : 'unspecified');
    }
    const db = await getDb();
    await db.runAsync(
      'INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value;',
      key,
      value,
    );
    dbEvents.emit('settings');
  }, []);

  const syncExchangeRate = useCallback(
    async (baseSymbol?: string, targetSymbol?: string): Promise<boolean> => {
      const fromSym = baseSymbol ?? settings.currencySymbol;
      const toSym = targetSymbol ?? settings.secondaryCurrencySymbol;
      if (!toSym) return false;
      if (syncInFlight) return syncInFlight;

      setSyncingRate(true);
      syncInFlight = (async () => {
        try {
          const result = await fetchExchangeRates(fromSym, toSym);
          if (!result) return false;

          const db = await getDb();
          const pairs: [string, string][] = [
            ['exchange_rate', String(result.rate)],
            ['exchange_rate_updated_at', result.updatedAt],
            ['exchange_rates_json', JSON.stringify(result.rates)],
          ];
          for (const [k, v] of pairs) {
            await db.runAsync(
              'INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value;',
              k,
              v,
            );
          }
          dbEvents.emit('settings');
          return true;
        } finally {
          syncInFlight = null;
          setSyncingRate(false);
        }
      })();

      return syncInFlight;
    },
    [settings.currencySymbol, settings.secondaryCurrencySymbol],
  );

  // Quietly refresh cached FX rate in the background if dual currency is enabled and stale (>12h)
  useEffect(() => {
    if (!settings.secondaryCurrencySymbol) return;
    const lastMs = settings.exchangeRateUpdatedAt
      ? Date.parse(settings.exchangeRateUpdatedAt)
      : 0;
    if (!lastMs || Date.now() - lastMs > AUTO_SYNC_INTERVAL_MS) {
      void Promise.resolve().then(() =>
        syncExchangeRate(settings.currencySymbol, settings.secondaryCurrencySymbol ?? undefined),
      );
    }
  }, [
    settings.currencySymbol,
    settings.secondaryCurrencySymbol,
    settings.exchangeRateUpdatedAt,
    syncExchangeRate,
  ]);

  return { settings, updateSetting, syncExchangeRate, syncingRate };
}
