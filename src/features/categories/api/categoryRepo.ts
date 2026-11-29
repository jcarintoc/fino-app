import * as Crypto from 'expo-crypto';

import { getDb } from '@/db/client';
import { dbEvents } from '@/shared/events/dbEvents';

import type { Category, CategoryType, CreateCategoryInput } from '../types/category.types';

interface CategoryRow {
  id: string;
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
  monthly_budget_minor: number | null;
  sort_order: number;
  is_archived: number;
  created_at: string;
}

function mapRow(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    icon: row.icon,
    color: row.color,
    monthlyBudgetMinor: row.monthly_budget_minor ?? null,
    sortOrder: row.sort_order,
    isArchived: row.is_archived === 1,
    createdAt: row.created_at,
  };
}

export const categoryRepo = {
  async list(options?: { type?: CategoryType; includeArchived?: boolean }): Promise<Category[]> {
    const db = await getDb();
    const clauses: string[] = [];
    const params: (string | number)[] = [];

    if (options?.type) {
      clauses.push('type = ?');
      params.push(options.type);
    }
    if (!options?.includeArchived) {
      clauses.push('is_archived = 0');
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await db.getAllAsync<CategoryRow>(
      `SELECT * FROM categories ${where} ORDER BY sort_order ASC, created_at ASC;`,
      params,
    );
    return rows.map(mapRow);
  },

  async create(input: CreateCategoryInput): Promise<string> {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();

    const maxRow = await db.getFirstAsync<{ max_order: number | null }>(
      'SELECT MAX(sort_order) as max_order FROM categories WHERE type = ?;',
      input.type,
    );
    const sortOrder = (maxRow?.max_order ?? 0) + 1;

    await db.runAsync(
      `INSERT INTO categories (id, name, type, icon, color, sort_order, is_archived, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?);`,
      id,
      input.name.trim(),
      input.type,
      input.icon,
      input.color,
      sortOrder,
      now,
    );
    dbEvents.emit('categories');
    return id;
  },

  async setArchived(id: string, archived: boolean): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      'UPDATE categories SET is_archived = ? WHERE id = ?;',
      archived ? 1 : 0,
      id,
    );
    dbEvents.emit('categories');
  },

  async update(
    id: string,
    input: { name: string; icon: string; monthlyBudgetMinor: number | null },
  ): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      'UPDATE categories SET name = ?, icon = ?, monthly_budget_minor = ? WHERE id = ?;',
      input.name.trim(),
      input.icon,
      input.monthlyBudgetMinor,
      id,
    );
    dbEvents.emit('categories');
  },

  async remove(id: string): Promise<void> {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('UPDATE transactions SET category_id = NULL WHERE category_id = ?;', id);
      await db.runAsync(
        'UPDATE transaction_templates SET category_id = NULL WHERE category_id = ?;',
        id,
      );
      await db.runAsync('UPDATE recurring_rules SET category_id = NULL WHERE category_id = ?;', id);
      await db.runAsync('DELETE FROM categories WHERE id = ?;', id);
    });
    dbEvents.emit('categories');
    dbEvents.emit('transactions');
    dbEvents.emit('templates');
    dbEvents.emit('recurring');
  },

  async reorder(orderedIds: string[]): Promise<void> {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      for (const [index, id] of orderedIds.entries()) {
        await db.runAsync('UPDATE categories SET sort_order = ? WHERE id = ?;', index, id);
      }
    });
    dbEvents.emit('categories');
  },
};
