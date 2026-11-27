import { useCallback, useEffect, useState } from 'react';
import { Appearance } from 'react-native';

import { getDb } from '@/db/client';
import { dbEvents } from '@/shared/events/dbEvents';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface AppSettings {
  currencySymbol: string;
  currencyDecimals: number;
  hideBalances: boolean;
  lastAccountId: string | null;
  themeMode: ThemeMode;
}

const INITIAL_SETTINGS: AppSettings = {
  currencySymbol: '$',
  currencyDecimals: 2,
  hideBalances: false,
  lastAccountId: null,
  themeMode: 'system',
};

/**
 * Shared reactive hook for app_settings (currency, balance masking, last wallet).
 */
export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);

  const reload = useCallback(async () => {
    const db = await getDb();
    const rows = await db.getAllAsync<{ key: string; value: string }>(
      'SELECT key, value FROM app_settings;',
    );
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const parsedDecimals = Number.parseInt(map.get('currency_decimals') ?? '2', 10);

    const rawTheme = map.get('theme_mode');
    const themeMode: ThemeMode =
      rawTheme === 'light' || rawTheme === 'dark' ? rawTheme : 'system';

    setSettings({
      currencySymbol: map.get('currency_symbol') || '$',
      currencyDecimals: Number.isNaN(parsedDecimals) ? 2 : parsedDecimals,
      hideBalances: map.get('hide_balances') === '1',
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

  return { settings, updateSetting };
}
