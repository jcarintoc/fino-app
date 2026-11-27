import { useCallback, useEffect, useMemo, useState } from 'react';

import { dbEvents } from '@/shared/events/dbEvents';
import { getDayLabel, toLocalDateKey } from '@/shared/utils/date';

import { transactionRepo } from '../api/transactionRepo';
import type {
  DailyTransactionGroup,
  HomeSummary,
  TransactionWithDetails,
} from '../types/transaction.types';

const INITIAL_SUMMARY: HomeSummary = {
  todayExpenseMinor: 0,
  monthExpenseMinor: 0,
  netTotalMinor: 0,
};

export function useTransactions() {
  const [items, setItems] = useState<TransactionWithDetails[]>([]);
  const [summary, setSummary] = useState<HomeSummary>(INITIAL_SUMMARY);

  const reload = useCallback(async () => {
    const [txns, sum] = await Promise.all([
      transactionRepo.listRecent(),
      transactionRepo.getSummary(),
    ]);
    setItems(txns);
    setSummary(sum);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(reload);
    const unsubTxns = dbEvents.subscribe('transactions', reload);
    const unsubAccounts = dbEvents.subscribe('accounts', reload);
    const unsubCategories = dbEvents.subscribe('categories', reload);
    return () => {
      unsubTxns();
      unsubAccounts();
      unsubCategories();
    };
  }, [reload]);

  const groups = useMemo<DailyTransactionGroup[]>(() => {
    const map = new Map<string, DailyTransactionGroup>();

    for (const txn of items) {
      const dateKey = toLocalDateKey(txn.transactedAt);
      let group = map.get(dateKey);
      if (!group) {
        group = {
          dateKey,
          label: getDayLabel(dateKey),
          expenseTotalMinor: 0,
          items: [],
        };
        map.set(dateKey, group);
      }
      group.items.push(txn);
      if (txn.type === 'expense') {
        group.expenseTotalMinor += txn.amountMinor;
      }
    }

    return Array.from(map.values());
  }, [items]);

  return { groups, summary };
}
