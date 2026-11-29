import * as Crypto from 'expo-crypto';

import { getDb } from '@/db/client';
import { dbEvents } from '@/shared/events/dbEvents';
import type { AppSettings } from '@/shared/hooks/useSettings';
import { getMonthBounds, getTodayBounds } from '@/shared/utils/date';
import { convertBetweenCurrencies } from '@/shared/utils/money';

import type {
  HomeSummary,
  Transaction,
  TransactionFilters,
  TransactionInput,
  TransactionType,
  TransactionWithDetails,
} from '../types/transaction.types';

interface TransactionDetailRow {
  id: string;
  type: TransactionType;
  amount_minor: number;
  to_amount_minor: number | null;
  account_id: string;
  to_account_id: string | null;
  category_id: string | null;
  recurring_rule_id: string | null;
  note: string | null;
  transacted_at: string;
  created_at: string;
  updated_at: string;
  account_name: string;
  account_currency_code: string;
  account_currency_decimals: number;
  to_account_name: string | null;
  to_account_currency_code: string | null;
  to_account_currency_decimals: number | null;
  category_name: string | null;
  category_icon: string | null;
  category_color: string | null;
}

function mapDetailRow(row: TransactionDetailRow): TransactionWithDetails {
  return {
    id: row.id,
    type: row.type,
    amountMinor: row.amount_minor,
    toAmountMinor: row.to_amount_minor ?? null,
    accountId: row.account_id,
    toAccountId: row.to_account_id,
    categoryId: row.category_id,
    recurringRuleId: row.recurring_rule_id ?? null,
    note: row.note,
    transactedAt: row.transacted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    accountName: row.account_name,
    accountCurrencyCode: row.account_currency_code || '$',
    accountCurrencyDecimals:
      typeof row.account_currency_decimals === 'number'
        ? row.account_currency_decimals
        : 2,
    toAccountName: row.to_account_name,
    toAccountCurrencyCode: row.to_account_currency_code,
    toAccountCurrencyDecimals: row.to_account_currency_decimals,
    categoryName: row.category_name,
    categoryIcon: row.category_icon,
    categoryColor: row.category_color,
  };
}

const DETAIL_SELECT = `
SELECT
  t.*,
  a.name AS account_name,
  a.currency_code AS account_currency_code,
  a.currency_decimals AS account_currency_decimals,
  ta.name AS to_account_name,
  ta.currency_code AS to_account_currency_code,
  ta.currency_decimals AS to_account_currency_decimals,
  c.name AS category_name,
  c.icon AS category_icon,
  c.color AS category_color
FROM transactions t
JOIN accounts a ON a.id = t.account_id
LEFT JOIN accounts ta ON ta.id = t.to_account_id
LEFT JOIN categories c ON c.id = t.category_id
`;

export const transactionRepo = {
  async listFiltered(
    filters?: Partial<TransactionFilters>,
    limit = 500,
  ): Promise<TransactionWithDetails[]> {
    const db = await getDb();
    const clauses: string[] = [];
    const params: (string | number)[] = [];

    const query = filters?.query?.trim().toLowerCase();
    if (query) {
      const pattern = `%${query}%`;
      clauses.push(
        "(LOWER(COALESCE(t.note, '')) LIKE ? OR LOWER(COALESCE(c.name, '')) LIKE ? OR LOWER(a.name) LIKE ? OR LOWER(COALESCE(ta.name, '')) LIKE ?)",
      );
      params.push(pattern, pattern, pattern, pattern);
    }

    if (filters?.type && filters.type !== 'all') {
      clauses.push('t.type = ?');
      params.push(filters.type);
    }

    if (filters?.accountId) {
      clauses.push('(t.account_id = ? OR t.to_account_id = ?)');
      params.push(filters.accountId, filters.accountId);
    }

    if (filters?.categoryId) {
      clauses.push('t.category_id = ?');
      params.push(filters.categoryId);
    }

    if (filters?.datePreset && filters.datePreset !== 'all') {
      const now = new Date();
      let bounds: { startIso: string; endIso: string };
      if (filters.datePreset === 'today') {
        bounds = getTodayBounds();
      } else if (filters.datePreset === 'week') {
        const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
        const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
        bounds = { startIso: start.toISOString(), endIso: end.toISOString() };
      } else {
        bounds = getMonthBounds(now.getFullYear(), now.getMonth());
      }
      clauses.push('t.transacted_at >= ? AND t.transacted_at < ?');
      params.push(bounds.startIso, bounds.endIso);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await db.getAllAsync<TransactionDetailRow>(
      `${DETAIL_SELECT} ${where} ORDER BY t.transacted_at DESC, t.created_at DESC LIMIT ?;`,
      [...params, limit],
    );
    return rows.map(mapDetailRow);
  },

  async listByAccount(accountId: string, limit = 50): Promise<TransactionWithDetails[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<TransactionDetailRow>(
      `${DETAIL_SELECT} WHERE t.account_id = ? OR t.to_account_id = ? ORDER BY t.transacted_at DESC, t.created_at DESC LIMIT ?;`,
      accountId,
      accountId,
      limit,
    );
    return rows.map(mapDetailRow);
  },

  async listByRecurringRule(ruleId: string, limit = 50): Promise<TransactionWithDetails[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<TransactionDetailRow>(
      `${DETAIL_SELECT} WHERE t.recurring_rule_id = ? ORDER BY t.transacted_at DESC, t.created_at DESC LIMIT ?;`,
      ruleId,
      limit,
    );
    return rows.map(mapDetailRow);
  },

  async getDetailById(id: string): Promise<TransactionWithDetails | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<TransactionDetailRow>(
      `${DETAIL_SELECT} WHERE t.id = ?;`,
      id,
    );
    return row ? mapDetailRow(row) : null;
  },

  async getById(id: string): Promise<Transaction | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<{
      id: string;
      type: TransactionType;
      amount_minor: number;
      to_amount_minor: number | null;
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
      toAmountMinor: row.to_amount_minor ?? null,
      accountId: row.account_id,
      toAccountId: row.to_account_id,
      categoryId: row.category_id,
      note: row.note,
      transactedAt: row.transacted_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },

  async getSummary(settings: AppSettings): Promise<HomeSummary> {
    const db = await getDb();
    const now = new Date();
    const today = getTodayBounds();
    const month = getMonthBounds(now.getFullYear(), now.getMonth());

    const [todayRows, monthRows, walletRows] = await Promise.all([
      db.getAllAsync<{
        total: number;
        currency_code: string;
        currency_decimals: number;
      }>(
        `SELECT COALESCE(SUM(t.amount_minor), 0) AS total, a.currency_code, a.currency_decimals
         FROM transactions t
         JOIN accounts a ON a.id = t.account_id
         WHERE t.type = 'expense' AND t.transacted_at >= ? AND t.transacted_at < ?
         GROUP BY a.currency_code, a.currency_decimals;`,
        today.startIso,
        today.endIso,
      ),
      db.getAllAsync<{
        total: number;
        currency_code: string;
        currency_decimals: number;
      }>(
        `SELECT COALESCE(SUM(t.amount_minor), 0) AS total, a.currency_code, a.currency_decimals
         FROM transactions t
         JOIN accounts a ON a.id = t.account_id
         WHERE t.type = 'expense' AND t.transacted_at >= ? AND t.transacted_at < ?
         GROUP BY a.currency_code, a.currency_decimals;`,
        month.startIso,
        month.endIso,
      ),
      db.getAllAsync<{
        total: number;
        currency_code: string;
        currency_decimals: number;
      }>(
        `SELECT
          a.currency_code,
          a.currency_decimals,
          (
            a.initial_balance_minor
            + COALESCE((SELECT SUM(t.amount_minor) FROM transactions t WHERE t.account_id = a.id AND t.type = 'income'), 0)
            - COALESCE((SELECT SUM(t.amount_minor) FROM transactions t WHERE t.account_id = a.id AND t.type = 'expense'), 0)
            + COALESCE((SELECT SUM(COALESCE(t.to_amount_minor, t.amount_minor)) FROM transactions t WHERE t.to_account_id = a.id AND t.type = 'transfer'), 0)
            - COALESCE((SELECT SUM(t.amount_minor) FROM transactions t WHERE t.account_id = a.id AND t.type = 'transfer'), 0)
          ) AS total
        FROM accounts a
        WHERE a.is_archived = 0 AND a.include_in_total = 1;`,
      ),
    ]);

    const sumConverted = (
      rows: { total: number; currency_code: string; currency_decimals: number }[],
    ) =>
      rows.reduce((sum, r) => {
        const converted = convertBetweenCurrencies(
          r.total,
          r.currency_code || settings.currencySymbol,
          typeof r.currency_decimals === 'number' ? r.currency_decimals : 2,
          settings.currencySymbol,
          settings.currencyDecimals,
          settings,
        );
        return sum + (converted ?? r.total);
      }, 0);

    return {
      todayExpenseMinor: sumConverted(todayRows),
      monthExpenseMinor: sumConverted(monthRows),
      netTotalMinor: sumConverted(walletRows),
    };
  },

  async create(input: TransactionInput): Promise<string> {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT INTO transactions (
          id, type, amount_minor, to_amount_minor, account_id, to_account_id, category_id, recurring_rule_id, note, transacted_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        id,
        input.type,
        input.amountMinor,
        input.type === 'transfer' ? (input.toAmountMinor ?? null) : null,
        input.accountId,
        input.type === 'transfer' ? input.toAccountId : null,
        input.type === 'transfer' ? null : input.categoryId,
        input.recurringRuleId ?? null,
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
       SET type = ?, amount_minor = ?, to_amount_minor = ?, account_id = ?, to_account_id = ?, category_id = ?, note = ?, transacted_at = ?, updated_at = ?
       WHERE id = ?;`,
      input.type,
      input.amountMinor,
      input.type === 'transfer' ? (input.toAmountMinor ?? null) : null,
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
