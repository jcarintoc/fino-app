import { useCallback, useEffect, useState } from 'react';

import { dbEvents } from '@/shared/events/dbEvents';
import { useSettings } from '@/shared/hooks/useSettings';

import {
  analyticsRepo,
  type CategoryTransactionItem,
  type MonthlyBreakdown,
} from '../api/analyticsRepo';

const EMPTY_BREAKDOWN: MonthlyBreakdown = {
  totalExpenseMinor: 0,
  categories: [],
};

export function useMonthlyAnalytics() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [monthIndex, setMonthIndex] = useState(now.getMonth());
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [breakdown, setBreakdown] = useState<MonthlyBreakdown>(EMPTY_BREAKDOWN);
  const [categoryTransactions, setCategoryTransactions] = useState<CategoryTransactionItem[]>([]);
  const { settings } = useSettings();

  const reload = useCallback(async () => {
    const data = await analyticsRepo.getMonthlyBreakdown(year, monthIndex, settings);
    setBreakdown(data);

    if (selectedCategoryId && data.categories.some((c) => c.categoryId === selectedCategoryId)) {
      setCategoryTransactions(
        await analyticsRepo.listCategoryTransactions(year, monthIndex, selectedCategoryId),
      );
    } else {
      setSelectedCategoryId(null);
      setCategoryTransactions([]);
    }
  }, [year, monthIndex, selectedCategoryId, settings]);

  useEffect(() => {
    void Promise.resolve().then(reload);
    const unsubTxns = dbEvents.subscribe('transactions', reload);
    const unsubCats = dbEvents.subscribe('categories', reload);
    return () => {
      unsubTxns();
      unsubCats();
    };
  }, [reload]);

  function shiftMonth(delta: number) {
    const shifted = new Date(year, monthIndex + delta, 1);
    setYear(shifted.getFullYear());
    setMonthIndex(shifted.getMonth());
    setSelectedCategoryId(null);
  }

  function toggleCategory(categoryId: string) {
    setSelectedCategoryId((prev) => (prev === categoryId ? null : categoryId));
  }

  return {
    year,
    monthIndex,
    breakdown,
    selectedCategoryId,
    categoryTransactions,
    prevMonth: () => shiftMonth(-1),
    nextMonth: () => shiftMonth(1),
    toggleCategory,
  };
}
