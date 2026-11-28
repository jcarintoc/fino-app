import { useCallback, useEffect, useState } from 'react';

import { dbEvents } from '@/shared/events/dbEvents';
import { useSettings } from '@/shared/hooks/useSettings';

import { analyticsRepo, type CategoryBreakdownItem } from '../api/analyticsRepo';

/**
 * Tracks expense categories that have exceeded their monthly budget in the current month.
 */
export function useBudgetAlerts(): CategoryBreakdownItem[] {
  const { settings } = useSettings();
  const [alerts, setAlerts] = useState<CategoryBreakdownItem[]>([]);

  const reload = useCallback(async () => {
    const now = new Date();
    const { categories } = await analyticsRepo.getMonthlyBreakdown(
      now.getFullYear(),
      now.getMonth(),
      settings,
    );
    setAlerts(categories.filter((c) => c.isOverBudget));
  }, [settings]);

  useEffect(() => {
    void Promise.resolve().then(reload);
    const unsubTxns = dbEvents.subscribe('transactions', reload);
    const unsubCats = dbEvents.subscribe('categories', reload);
    return () => {
      unsubTxns();
      unsubCats();
    };
  }, [reload]);

  return alerts;
}
