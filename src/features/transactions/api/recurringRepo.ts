import * as Crypto from 'expo-crypto';

import { getDb } from '@/db/client';
import { dbEvents } from '@/shared/events/dbEvents';
import type { AppSettings } from '@/shared/hooks/useSettings';
import { convertBetweenCurrencies } from '@/shared/utils/money';
import { syncRecurringNotifications } from '@/shared/utils/reminders';

import type { TransactionType } from '../types/transaction.types';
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

export interface SubscriptionInput {
  name: string;
  amountMinor: number;
  currencyCode: string;
  currencyDecimals: number;
  accountId: string;
  categoryId: string | null;
  frequency: RecurringFrequency;
  nextRunAt: string;
  totalPayments?: number | null;
  paidCount?: number;
}

export interface RecurringRule {
  id: string;
  type: TransactionType;
  amountMinor: number;
  toAmountMinor: number | null;
  currencyCode: string;
  currencyDecimals: number;
  accountId: string;
  toAccountId: string | null;
  categoryId: string | null;
  note: string | null;
  frequency: RecurringFrequency;
  dayOfMonth: number | null;
  nextRunAt: string;
  isActive: boolean;
  totalPayments: number | null;
  paidCount: number;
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
  currency_code: string | null;
  currency_decimals: number | null;
  account_id: string;
  to_account_id: string | null;
  category_id: string | null;
  note: string | null;
  frequency: RecurringFrequency;
  day_of_month: number | null;
  next_run_at: string;
  is_active: number;
  total_payments: number | null;
  paid_count: number;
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

const MONTHLY_FACTORS: Record<RecurringFrequency, number> = {
  daily: 365 / 12,
  weekly: 52 / 12,
  biweekly: 26 / 12,
  monthly: 1,
  quarterly: 1 / 3,
  yearly: 1 / 12,
};

export function totalMonthlyMinor(rules: RecurringRule[], settings: AppSettings): number {
  return rules.reduce((sum, rule) => {
    const monthly = Math.round(rule.amountMinor * MONTHLY_FACTORS[rule.frequency]);
    const converted = convertBetweenCurrencies(
      monthly,
      rule.currencyCode,
      rule.currencyDecimals,
      settings.currencySymbol,
      settings.currencyDecimals,
      settings,
    );
    return sum + (converted ?? monthly);
  }, 0);
}

export function totalRemainingMinor(rules: RecurringRule[], settings: AppSettings): number {
  return rules.reduce((sum, rule) => {
    if (rule.totalPayments === null) return sum;
    const remaining = Math.max(0, rule.totalPayments - rule.paidCount) * rule.amountMinor;
    const converted = convertBetweenCurrencies(
      remaining,
      rule.currencyCode,
      rule.currencyDecimals,
      settings.currencySymbol,
      settings.currencyDecimals,
      settings,
    );
    return sum + (converted ?? remaining);
  }, 0);
}

export function daysUntilRenewal(nextRunAt: string, now = new Date()): number {
  const target = new Date(nextRunAt);
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate(),
  ).getTime();
  return Math.round((startTarget - startToday) / 86_400_000);
}

export function formatRenewalCountdown(nextRunAt: string, now = new Date()): string {
  const days = daysUntilRenewal(nextRunAt, now);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

export function getInstallmentProgress(rule: RecurringRule) {
  if (rule.totalPayments === null) return null;
  const remainingPayments = Math.max(0, rule.totalPayments - rule.paidCount);
  return {
    totalPayments: rule.totalPayments,
    remainingPayments,
    remainingMinor: remainingPayments * rule.amountMinor,
    progressValue: Math.min(100, Math.round((rule.paidCount / rule.totalPayments) * 100)),
    isCompleted: rule.paidCount >= rule.totalPayments,
  };
}

function mapRow(r: RecurringQueryRow): RecurringRule {
  const accountCurrencyCode = r.account_currency_code || '$';
  const accountCurrencyDecimals =
    typeof r.account_currency_decimals === 'number' ? r.account_currency_decimals : 2;
  return {
    id: r.id,
    type: r.type,
    amountMinor: r.amount_minor,
    toAmountMinor: r.to_amount_minor ?? null,
    currencyCode: r.currency_code || accountCurrencyCode,
    currencyDecimals:
      typeof r.currency_decimals === 'number'
        ? r.currency_decimals
        : accountCurrencyDecimals,
    accountId: r.account_id,
    toAccountId: r.to_account_id,
    categoryId: r.category_id,
    note: r.note,
    frequency: r.frequency,
    dayOfMonth: r.day_of_month ?? null,
    nextRunAt: r.next_run_at,
    isActive: r.is_active === 1,
    totalPayments: r.total_payments ?? null,
    paidCount: r.paid_count ?? 0,
    createdAt: r.created_at,
    accountName: r.account_name,
    accountCurrencyCode,
    accountCurrencyDecimals,
    toAccountName: r.to_account_name,
    categoryName: r.category_name,
    categoryIcon: r.category_icon,
  };
}

let inFlightRunDue: Promise<number> | null = null;

const RECURRING_SELECT = `SELECT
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
LEFT JOIN categories c ON c.id = r.category_id`;

export const recurringRepo = {
  async list(): Promise<RecurringRule[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<RecurringQueryRow>(
      `${RECURRING_SELECT} ORDER BY r.is_active DESC, r.next_run_at ASC;`,
    );
    return rows.map(mapRow);
  },

  async getById(id: string): Promise<RecurringRule | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<RecurringQueryRow>(
      `${RECURRING_SELECT} WHERE r.id = ?;`,
      id,
    );
    return row ? mapRow(row) : null;
  },

  async createSubscription(input: SubscriptionInput): Promise<string> {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();
    const dayOfMonth = MONTH_STEP[input.frequency]
      ? new Date(input.nextRunAt).getDate()
      : null;
    const totalPayments = input.totalPayments ?? null;
    const paidCount = input.paidCount ?? 0;
    const isActive = totalPayments !== null && paidCount >= totalPayments ? 0 : 1;

    await db.runAsync(
      `INSERT INTO recurring_rules (
        id, type, amount_minor, to_amount_minor, currency_code, currency_decimals,
        account_id, to_account_id, category_id, note, frequency, day_of_month, next_run_at, is_active, total_payments, paid_count, created_at
      ) VALUES (?, 'expense', ?, NULL, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      id,
      input.amountMinor,
      input.currencyCode,
      input.currencyDecimals,
      input.accountId,
      input.categoryId,
      input.name.trim() || null,
      input.frequency,
      dayOfMonth,
      input.nextRunAt,
      isActive,
      totalPayments,
      paidCount,
      now,
    );

    dbEvents.emit('recurring');
    await this.runDue();
    void this.list().then(syncRecurringNotifications);
    return id;
  },

  async updateSubscription(id: string, input: SubscriptionInput): Promise<void> {
    const db = await getDb();
    const dayOfMonth = MONTH_STEP[input.frequency]
      ? new Date(input.nextRunAt).getDate()
      : null;
    const totalPayments = input.totalPayments ?? null;
    const paidCount = input.paidCount ?? 0;
    const completed = totalPayments !== null && paidCount >= totalPayments;

    await db.runAsync(
      `UPDATE recurring_rules
       SET amount_minor = ?, currency_code = ?, currency_decimals = ?,
           account_id = ?, category_id = ?, note = ?,
           frequency = ?, day_of_month = ?, next_run_at = ?,
           total_payments = ?, paid_count = ?, is_active = CASE WHEN ? = 1 THEN 0 ELSE is_active END
       WHERE id = ?;`,
      input.amountMinor,
      input.currencyCode,
      input.currencyDecimals,
      input.accountId,
      input.categoryId,
      input.name.trim() || null,
      input.frequency,
      dayOfMonth,
      input.nextRunAt,
      totalPayments,
      paidCount,
      completed ? 1 : 0,
      id,
    );

    dbEvents.emit('recurring');
    await this.runDue();
    void this.list().then(syncRecurringNotifications);
  },

  async setActive(id: string, active: boolean): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      'UPDATE recurring_rules SET is_active = ? WHERE id = ?;',
      active ? 1 : 0,
      id,
    );
    dbEvents.emit('recurring');
    void this.list().then(syncRecurringNotifications);
  },

  async remove(id: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM recurring_rules WHERE id = ?;', id);
    dbEvents.emit('recurring');
    void this.list().then(syncRecurringNotifications);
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
        currency_code: string | null;
        currency_decimals: number | null;
        account_id: string;
        to_account_id: string | null;
        category_id: string | null;
        note: string | null;
        frequency: RecurringFrequency;
        day_of_month: number | null;
        next_run_at: string;
        total_payments: number | null;
        paid_count: number;
        account_currency_code: string;
        account_currency_decimals: number;
      }>(
        `SELECT r.*, a.currency_code AS account_currency_code, a.currency_decimals AS account_currency_decimals
         FROM recurring_rules r
         JOIN accounts a ON a.id = r.account_id
         WHERE r.is_active = 1 AND r.next_run_at <= ?;`,
        nowIso,
      );

      let fxSettings: AppSettings | null = null;
      if (
        dueRules.some(
          (r) => r.currency_code && r.currency_code !== r.account_currency_code,
        )
      ) {
        const settingRows = await db.getAllAsync<{ key: string; value: string }>(
          'SELECT key, value FROM app_settings;',
        );
        const map = new Map(settingRows.map((s) => [s.key, s.value]));
        let ratesMap: Record<string, number> = {};
        try {
          const parsed = JSON.parse(map.get('exchange_rates_json') ?? '{}') as unknown;
          if (parsed && typeof parsed === 'object') {
            ratesMap = parsed as Record<string, number>;
          }
        } catch {
          ratesMap = {};
        }
        fxSettings = {
          currencySymbol: map.get('currency_symbol') || '$',
          currencyDecimals: Number.parseInt(map.get('currency_decimals') ?? '2', 10) || 2,
          secondaryCurrencySymbol: map.get('secondary_currency_symbol')?.trim() || null,
          secondaryCurrencyDecimals:
            Number.parseInt(map.get('secondary_currency_decimals') ?? '2', 10) || 2,
          exchangeRate: Number.parseFloat(map.get('exchange_rate') ?? '1') || 1,
          exchangeRateUpdatedAt: map.get('exchange_rate_updated_at') ?? null,
          ratesMap,
          hideBalances: false,
          biometricLock: false,
          dailyReminder: false,
          dailyReminderTime: '21:00',
          lastAccountId: null,
          themeMode: 'system',
        };
      }

      let createdCount = 0;
      for (const rule of dueRules) {
        const debitAmountMinor =
          rule.currency_code &&
          rule.currency_code !== rule.account_currency_code &&
          fxSettings
            ? (convertBetweenCurrencies(
                rule.amount_minor,
                rule.currency_code,
                rule.currency_decimals ?? 2,
                rule.account_currency_code || '$',
                rule.account_currency_decimals ?? 2,
                fxSettings,
              ) ?? rule.amount_minor)
            : rule.amount_minor;
        let nextRun = rule.next_run_at;
        let paidCount = rule.paid_count ?? 0;
        const totalPayments = rule.total_payments ?? null;
        let iterations = 0;
        while (nextRun <= nowIso && iterations < 60) {
          if (totalPayments !== null && paidCount >= totalPayments) {
            await db.runAsync('UPDATE recurring_rules SET is_active = 0 WHERE id = ?;', rule.id);
            break;
          }
          await transactionRepo.create({
            type: rule.type,
            amountMinor: debitAmountMinor,
            toAmountMinor: rule.to_amount_minor ?? null,
            accountId: rule.account_id,
            toAccountId: rule.to_account_id,
            categoryId: rule.category_id,
            note: rule.note,
            transactedAt: nextRun,
          });
          createdCount += 1;
          iterations += 1;
          paidCount += 1;
          nextRun = nextRunAfter(nextRun, rule.frequency, rule.day_of_month);
          const completed = totalPayments !== null && paidCount >= totalPayments;
          await db.runAsync(
            'UPDATE recurring_rules SET next_run_at = ?, paid_count = ?, is_active = ? WHERE id = ?;',
            nextRun,
            paidCount,
            completed ? 0 : 1,
            rule.id,
          );
          if (completed) break;
        }
      }

      if (createdCount > 0) {
        dbEvents.emit('recurring');
        void this.list().then(syncRecurringNotifications);
      }
      return createdCount;
    })().finally(() => {
      inFlightRunDue = null;
    });

    return inFlightRunDue;
  },
};
