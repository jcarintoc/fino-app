import * as Crypto from 'expo-crypto';

import { getDb } from '@/db/client';
import { dbEvents } from '@/shared/events/dbEvents';

import type { TransactionInput, TransactionType } from '../types/transaction.types';
import { transactionRepo } from './transactionRepo';

export type RecurringFrequency =
  | 'daily'
  | 'weekly'
  | 'biweekly'
  | 'monthly'
  | 'quarterly'
  | 'yearly';

export const RECURRING_FREQUENCIES: { key: RecurringFrequency; label: string }[] = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'biweekly', label: 'Biweekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'quarterly', label: 'Quarterly' },
  { key: 'yearly', label: 'Yearly' },
];

export interface RecurringRule {
  id: string;
  type: TransactionType;
  amountMinor: number;
  toAmountMinor: number | null;
  accountId: string;
  toAccountId: string | null;
  categoryId: string | null;
  note: string | null;
  frequency: RecurringFrequency;
  dayOfMonth: number | null;
  nextRunAt: string;
  isActive: boolean;
  createdAt: string;
  accountName: string;
  accountCurrencyCode: string;
  accountCurrencyDecimals: number;
  toAccountName: string | null;
  categoryName: string | null;
  categoryIcon: string | null;
}

interface RecurringQueryRow {
  id: string;
  type: TransactionType;
  amount_minor: number;
  to_amount_minor: number | null;
  account_id: string;
  to_account_id: string | null;
  category_id: string | null;
  note: string | null;
  frequency: RecurringFrequency;
  day_of_month: number | null;
  next_run_at: string;
  is_active: number;
  created_at: string;
  account_name: string;
  account_currency_code: string;
  account_currency_decimals: number;
  to_account_name: string | null;
  category_name: string | null;
  category_icon: string | null;
}

const MONTH_STEP: Partial<Record<RecurringFrequency, number>> = {
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};

const DAY_STEP: Partial<Record<RecurringFrequency, number>> = {
  daily: 1,
  weekly: 7,
  biweekly: 14,
};

/**
 * Computes the next scheduled ISO timestamp after `iso` for the given frequency.
 */
export function nextRunAfter(
  iso: string,
  frequency: RecurringFrequency,
  dayOfMonth: number | null,
): string {
  const d = new Date(iso);
  const days = DAY_STEP[frequency];
  if (days) {
    d.setDate(d.getDate() + days);
    return d.toISOString();
  }
  const months = MONTH_STEP[frequency] ?? 1;
  const next = new Date(
    d.getFullYear(),
    d.getMonth() + months,
    1,
    d.getHours(),
    d.getMinutes(),
    d.getSeconds(),
    d.getMilliseconds(),
  );
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(dayOfMonth ?? d.getDate(), lastDay));
  return next.toISOString();
}

const FREQUENCY_FORMATTERS: Record<RecurringFrequency, (d: Date) => string> = {
  daily: () => 'Every day',
  weekly: (d) => `Every week · ${d.toLocaleDateString('en-US', { weekday: 'short' })}`,
  biweekly: (d) => `Every 2 weeks · ${d.toLocaleDateString('en-US', { weekday: 'short' })}`,
  monthly: (d) => `Every month · day ${d.getDate()}`,
  quarterly: (d) => `Every 3 months · day ${d.getDate()}`,
  yearly: (d) =>
    `Every year · ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
};

export function describeFrequency(frequency: RecurringFrequency, nextRunAt: string): string {
  return FREQUENCY_FORMATTERS[frequency](new Date(nextRunAt));
}

function mapRow(r: RecurringQueryRow): RecurringRule {
  return {
    id: r.id,
    type: r.type,
    amountMinor: r.amount_minor,
    toAmountMinor: r.to_amount_minor ?? null,
    accountId: r.account_id,
    toAccountId: r.to_account_id,
    categoryId: r.category_id,
    note: r.note,
    frequency: r.frequency,
    dayOfMonth: r.day_of_month ?? null,
    nextRunAt: r.next_run_at,
    isActive: r.is_active === 1,
    createdAt: r.created_at,
    accountName: r.account_name,
    accountCurrencyCode: r.account_currency_code || '$',
    accountCurrencyDecimals:
      typeof r.account_currency_decimals === 'number' ? r.account_currency_decimals : 2,
    toAccountName: r.to_account_name,
    categoryName: r.category_name,
    categoryIcon: r.category_icon,
  };
}

let inFlightRunDue: Promise<number> | null = null;

export const recurringRepo = {
  async list(): Promise<RecurringRule[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<RecurringQueryRow>(
      `SELECT
        r.*,
        a.name AS account_name,
        a.currency_code AS account_currency_code,
        a.currency_decimals AS account_currency_decimals,
        ta.name AS to_account_name,
        c.name AS category_name,
        c.icon AS category_icon
      FROM recurring_rules r
      JOIN accounts a ON a.id = r.account_id
      LEFT JOIN accounts ta ON ta.id = r.to_account_id
      LEFT JOIN categories c ON c.id = r.category_id
      ORDER BY r.is_active DESC, r.next_run_at ASC;`,
    );
    return rows.map(mapRow);
  },

  async create(
    input: TransactionInput,
    frequency: RecurringFrequency,
    firstDateIso: string,
  ): Promise<string> {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();
    const dayOfMonth = MONTH_STEP[frequency] ? new Date(firstDateIso).getDate() : null;
    const nextRunAt = nextRunAfter(firstDateIso, frequency, dayOfMonth);

    await db.runAsync(
      `INSERT INTO recurring_rules (
        id, type, amount_minor, to_amount_minor, account_id, to_account_id,
        category_id, note, frequency, day_of_month, next_run_at, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?);`,
      id,
      input.type,
      input.amountMinor,
      input.type === 'transfer' ? (input.toAmountMinor ?? null) : null,
      input.accountId,
      input.type === 'transfer' ? input.toAccountId : null,
      input.type === 'transfer' ? null : input.categoryId,
      input.note?.trim() || null,
      frequency,
      dayOfMonth,
      nextRunAt,
      now,
    );

    dbEvents.emit('recurring');
    return id;
  },

  async setActive(id: string, active: boolean): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      'UPDATE recurring_rules SET is_active = ? WHERE id = ?;',
      active ? 1 : 0,
      id,
    );
    dbEvents.emit('recurring');
  },

  async remove(id: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM recurring_rules WHERE id = ?;', id);
    dbEvents.emit('recurring');
  },

  async runDue(now = new Date()): Promise<number> {
    if (inFlightRunDue) return inFlightRunDue;

    inFlightRunDue = (async () => {
      const db = await getDb();
      const nowIso = now.toISOString();
      const dueRules = await db.getAllAsync<{
        id: string;
        type: TransactionType;
        amount_minor: number;
        to_amount_minor: number | null;
        account_id: string;
        to_account_id: string | null;
        category_id: string | null;
        note: string | null;
        frequency: RecurringFrequency;
        day_of_month: number | null;
        next_run_at: string;
      }>(
        'SELECT * FROM recurring_rules WHERE is_active = 1 AND next_run_at <= ?;',
        nowIso,
      );

      let createdCount = 0;
      for (const rule of dueRules) {
        let nextRun = rule.next_run_at;
        let iterations = 0;
        while (nextRun <= nowIso && iterations < 60) {
          await transactionRepo.create({
            type: rule.type,
            amountMinor: rule.amount_minor,
            toAmountMinor: rule.to_amount_minor ?? null,
            accountId: rule.account_id,
            toAccountId: rule.to_account_id,
            categoryId: rule.category_id,
            note: rule.note,
            transactedAt: nextRun,
          });
          createdCount += 1;
          iterations += 1;
          nextRun = nextRunAfter(nextRun, rule.frequency, rule.day_of_month);
          await db.runAsync(
            'UPDATE recurring_rules SET next_run_at = ? WHERE id = ?;',
            nextRun,
            rule.id,
          );
        }
      }

      if (createdCount > 0) {
        dbEvents.emit('recurring');
      }
      return createdCount;
    })().finally(() => {
      inFlightRunDue = null;
    });

    return inFlightRunDue;
  },
};
