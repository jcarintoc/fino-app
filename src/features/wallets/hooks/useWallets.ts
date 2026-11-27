import { useCallback, useEffect, useMemo, useState } from 'react';

import { dbEvents } from '@/shared/events/dbEvents';

import { walletRepo } from '../api/walletRepo';
import type { WalletWithBalance } from '../types/wallet.types';

export function useWallets(options?: { includeArchived?: boolean }) {
  const [wallets, setWallets] = useState<WalletWithBalance[]>([]);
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
        .reduce((sum, w) => sum + w.currentBalanceMinor, 0),
    [wallets],
  );

  return { wallets, netTotalMinor };
}
