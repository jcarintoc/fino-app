import { useCallback, useEffect, useState } from 'react';

import { getDb } from '@/db/client';
import { dbEvents } from '@/shared/events/dbEvents';

export interface AppSettings {
  currencySymbol: string;
  currencyDecimals: number;
  hideBalances: boolean;
  lastAccountId: string | null;
}

const INITIAL_SETTINGS: AppSettings = {
  currencySymbol: '$',
  currencyDecimals: 2,
  hideBalances: false,
  lastAccountId: null,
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

    setSettings({
      currencySymbol: map.get('currency_symbol') || '$',
      currencyDecimals: Number.isNaN(parsedDecimals) ? 2 : parsedDecimals,
      hideBalances: map.get('hide_balances') === '1',
      lastAccountId: map.get('last_account_id') ?? null,
    });
  }, []);

  useEffect(() => {
    void Promise.resolve().then(reload);
    return dbEvents.subscribe('settings', reload);
  }, [reload]);

  const updateSetting = useCallback(async (key: string, value: string) => {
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
