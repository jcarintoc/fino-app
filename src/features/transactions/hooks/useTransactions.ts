import { useCallback, useEffect, useMemo, useState } from 'react';

import { dbEvents } from '@/shared/events/dbEvents';
import { useSettings } from '@/shared/hooks/useSettings';
import { getDayLabel, toLocalDateKey } from '@/shared/utils/date';
import { convertBetweenCurrencies } from '@/shared/utils/money';

import { transactionRepo } from '../api/transactionRepo';
import type {
  DailyTransactionGroup,
  HomeSummary,
  TransactionFilters,
  TransactionWithDetails,
} from '../types/transaction.types';

const INITIAL_SUMMARY: HomeSummary = {
  todayExpenseMinor: 0,
  monthExpenseMinor: 0,
  netTotalMinor: 0,
};

export function useTransactions(filters?: TransactionFilters) {
  const [items, setItems] = useState<TransactionWithDetails[]>([]);
  const [summary, setSummary] = useState<HomeSummary>(INITIAL_SUMMARY);
  const { settings } = useSettings();

  const reload = useCallback(async () => {
    const [txns, sum] = await Promise.all([
      transactionRepo.listFiltered(filters),
      transactionRepo.getSummary(settings),
    ]);
    setItems(txns);
    setSummary(sum);
  }, [filters, settings]);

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
        const converted = convertBetweenCurrencies(
          txn.amountMinor,
          txn.accountCurrencyCode,
          txn.accountCurrencyDecimals,
          settings.currencySymbol,
          settings.currencyDecimals,
          settings,
        );
        group.expenseTotalMinor += converted ?? txn.amountMinor;
      }
    }

    return Array.from(map.values());
  }, [items, settings]);

  return { groups, summary, filteredItems: items };
}
