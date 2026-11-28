import { useCallback, useEffect, useMemo, useState } from 'react';

import { dbEvents } from '@/shared/events/dbEvents';
import { useSettings } from '@/shared/hooks/useSettings';
import { convertBetweenCurrencies } from '@/shared/utils/money';

import { walletRepo } from '../api/walletRepo';
import type { WalletWithBalance } from '../types/wallet.types';

export function useWallets(options?: { includeArchived?: boolean }) {
  const [wallets, setWallets] = useState<WalletWithBalance[]>([]);
  const { settings } = useSettings();
  const includeArchived = options?.includeArchived ?? false;

  const reload = useCallback(async () => {
    setWallets(await walletRepo.list({ includeArchived }));
  }, [includeArchived]);

  useEffect(() => {
    void Promise.resolve().then(reload);
    const unsubAccounts = dbEvents.subscribe('accounts', reload);
    const unsubTxns = dbEvents.subscribe('transactions', reload);
    return () => {
      unsubAccounts();
      unsubTxns();
    };
  }, [reload]);

  const netTotalMinor = useMemo(
    () =>
      wallets
        .filter((w) => !w.isArchived && w.includeInTotal)
        .reduce((sum, w) => {
          const converted = convertBetweenCurrencies(
            w.currentBalanceMinor,
            w.currencyCode,
            w.currencyDecimals,
            settings.currencySymbol,
            settings.currencyDecimals,
            settings,
          );
          return sum + (converted ?? w.currentBalanceMinor);
        }, 0),
    [wallets, settings],
  );

  return { wallets, netTotalMinor };
}
