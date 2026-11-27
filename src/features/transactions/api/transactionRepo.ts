import * as Crypto from 'expo-crypto';

import { getDb } from '@/db/client';
import { dbEvents } from '@/shared/events/dbEvents';
import { getMonthBounds, getTodayBounds } from '@/shared/utils/date';

import type {
  HomeSummary,
  Transaction,
  TransactionInput,
  TransactionType,
  TransactionWithDetails,
} from '../types/transaction.types';

interface TransactionDetailRow {
  id: string;
  type: TransactionType;
  amount_minor: number;
  account_id: string;
  to_account_id: string | null;
  category_id: string | null;
  note: string | null;
  transacted_at: string;
  created_at: string;
  updated_at: string;
  account_name: string;
  to_account_name: string | null;
  category_name: string | null;
  category_icon: string | null;
  category_color: string | null;
}

function mapDetailRow(row: TransactionDetailRow): TransactionWithDetails {
  return {
    id: row.id,
    type: row.type,
    amountMinor: row.amount_minor,
    accountId: row.account_id,
    toAccountId: row.to_account_id,
    categoryId: row.category_id,
    note: row.note,
    transactedAt: row.transacted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    accountName: row.account_name,
    toAccountName: row.to_account_name,
    categoryName: row.category_name,
    categoryIcon: row.category_icon,
    categoryColor: row.category_color,
  };
}

export const transactionRepo = {
  async listRecent(limit = 200): Promise<TransactionWithDetails[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<TransactionDetailRow>(
      `SELECT
        t.*,
        a.name AS account_name,
        ta.name AS to_account_name,
        c.name AS category_name,
        c.icon AS category_icon,
        c.color AS category_color
      FROM transactions t
      JOIN accounts a ON a.id = t.account_id
      LEFT JOIN accounts ta ON ta.id = t.to_account_id
      LEFT JOIN categories c ON c.id = t.category_id
      ORDER BY t.transacted_at DESC, t.created_at DESC
      LIMIT ?;`,
      limit,
    );
    return rows.map(mapDetailRow);
  },

  async getById(id: string): Promise<Transaction | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<{
      id: string;
      type: TransactionType;
      amount_minor: number;
      account_id: string;
      to_account_id: string | null;
      category_id: string | null;
      note: string | null;
      transacted_at: string;
      created_at: string;
      updated_at: string;
    }>('SELECT * FROM transactions WHERE id = ?;', id);

    if (!row) return null;
    return {
      id: row.id,
      type: row.type,
      amountMinor: row.amount_minor,
      accountId: row.account_id,
      toAccountId: row.to_account_id,
      categoryId: row.category_id,
      note: row.note,
      transactedAt: row.transacted_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },

  async getSummary(): Promise<HomeSummary> {
    const db = await getDb();
    const now = new Date();
    const today = getTodayBounds();
    const month = getMonthBounds(now.getFullYear(), now.getMonth());

    const [todayRow, monthRow, netRow] = await Promise.all([
      db.getFirstAsync<{ total: number }>(
        `SELECT COALESCE(SUM(amount_minor), 0) AS total
         FROM transactions
         WHERE type = 'expense' AND transacted_at >= ? AND transacted_at < ?;`,
        today.startIso,
        today.endIso,
      ),
      db.getFirstAsync<{ total: number }>(
        `SELECT COALESCE(SUM(amount_minor), 0) AS total
         FROM transactions
         WHERE type = 'expense' AND transacted_at >= ? AND transacted_at < ?;`,
        month.startIso,
        month.endIso,
      ),
      db.getFirstAsync<{ total: number }>(
        `SELECT COALESCE(SUM(
          a.initial_balance_minor
          + COALESCE((SELECT SUM(t.amount_minor) FROM transactions t WHERE t.account_id = a.id AND t.type = 'income'), 0)
          - COALESCE((SELECT SUM(t.amount_minor) FROM transactions t WHERE t.account_id = a.id AND t.type = 'expense'), 0)
          + COALESCE((SELECT SUM(t.amount_minor) FROM transactions t WHERE t.to_account_id = a.id AND t.type = 'transfer'), 0)
          - COALESCE((SELECT SUM(t.amount_minor) FROM transactions t WHERE t.account_id = a.id AND t.type = 'transfer'), 0)
        ), 0) AS total
        FROM accounts a
        WHERE a.is_archived = 0 AND a.include_in_total = 1;`,
      ),
    ]);

    return {
      todayExpenseMinor: todayRow?.total ?? 0,
      monthExpenseMinor: monthRow?.total ?? 0,
      netTotalMinor: netRow?.total ?? 0,
    };
  },

  async create(input: TransactionInput): Promise<string> {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT INTO transactions (
          id, type, amount_minor, account_id, to_account_id, category_id, note, transacted_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        id,
        input.type,
        input.amountMinor,
        input.accountId,
        input.type === 'transfer' ? input.toAccountId : null,
        input.type === 'transfer' ? null : input.categoryId,
        input.note?.trim() || null,
        input.transactedAt,
        now,
        now,
      );

      await db.runAsync(
        "INSERT INTO app_settings (key, value) VALUES ('last_account_id', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value;",
        input.accountId,
      );
    });

    dbEvents.emit('transactions');
    dbEvents.emit('settings');
    return id;
  },

  async update(id: string, input: TransactionInput): Promise<void> {
    const db = await getDb();
    const now = new Date().toISOString();

    await db.runAsync(
      `UPDATE transactions
       SET type = ?, amount_minor = ?, account_id = ?, to_account_id = ?, category_id = ?, note = ?, transacted_at = ?, updated_at = ?
       WHERE id = ?;`,
      input.type,
      input.amountMinor,
      input.accountId,
      input.type === 'transfer' ? input.toAccountId : null,
      input.type === 'transfer' ? null : input.categoryId,
      input.note?.trim() || null,
      input.transactedAt,
      now,
      id,
    );
    dbEvents.emit('transactions');
  },

  async remove(id: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM transactions WHERE id = ?;', id);
    dbEvents.emit('transactions');
  },
};
