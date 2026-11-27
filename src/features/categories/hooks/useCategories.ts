import { useCallback, useEffect, useState } from 'react';

import { dbEvents } from '@/shared/events/dbEvents';

import { categoryRepo } from '../api/categoryRepo';
import type { Category, CategoryType } from '../types/category.types';

export function useCategories(options?: { type?: CategoryType; includeArchived?: boolean }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const type = options?.type;
  const includeArchived = options?.includeArchived ?? false;

  const reload = useCallback(async () => {
    setCategories(await categoryRepo.list({ type, includeArchived }));
  }, [type, includeArchived]);

  useEffect(() => {
    void Promise.resolve().then(reload);
    return dbEvents.subscribe('categories', reload);
  }, [reload]);

  return { categories };
}
