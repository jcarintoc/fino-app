import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { getDb } from '@/db/client';
import { runWithBiometricLockSuppressed } from '@/shared/components/BiometricGate';
import { dbEvents } from '@/shared/events/dbEvents';

interface SettingRow {
  key: string;
  value: string;
}

interface AccountRow {
  id: string;
  name: string;
  type: string;
  currency_code?: string;
  currency_decimals?: number;
  initial_balance_minor: number;
  icon: string;
  color: string;
  skin_uri?: string | null;
  include_in_total: number;
  is_archived: number;
  created_at: string;
  updated_at: string;
}

interface CategoryRow {
  id: string;
  name: string;
  type: string;
  icon: string;
  color: string;
  monthly_budget_minor?: number | null;
  sort_order: number;
  is_archived: number;
  created_at: string;
}

interface TransactionRow {
  id: string;
  type: string;
  amount_minor: number;
  to_amount_minor?: number | null;
  account_id: string;
  to_account_id: string | null;
  category_id: string | null;
  recurring_rule_id?: string | null;
  note: string | null;
  transacted_at: string;
  created_at: string;
  updated_at: string;
}

interface TemplateRow {
  id: string;
  label: string;
  type: string;
  amount_minor: number;
  to_amount_minor?: number | null;
  account_id: string;
  to_account_id: string | null;
  category_id: string | null;
  recurring_rule_id?: string | null;
  note: string | null;
  sort_order: number;
  created_at: string;
}

interface RecurringRow {
  id: string;
  type: string;
  amount_minor: number;
  to_amount_minor?: number | null;
  currency_code?: string | null;
  currency_decimals?: number | null;
  account_id: string;
  to_account_id: string | null;
  category_id: string | null;
  recurring_rule_id?: string | null;
  note: string | null;
  frequency: string;
  day_of_month: number | null;
  next_run_at: string;
  is_active: number;
  total_payments?: number | null;
  paid_count?: number;
  created_at: string;
}

export interface BackupPayload {
  app: 'Fino';
  schemaVersion: 1;
  exportedAt: string;
  data: {
    settings: SettingRow[];
    accounts: AccountRow[];
    categories: CategoryRow[];
    transactions: TransactionRow[];
    templates?: TemplateRow[];
    recurring?: RecurringRow[];
  };
}

function existingSkinUri(uri: string | null | undefined): string | null {
  if (!uri) return null;
  try {
    return new File(uri).exists ? uri : null;
  } catch {
    return null;
  }
}

function isValidBackup(value: unknown): value is BackupPayload {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<BackupPayload>;
  return (
    v.app === 'Fino' &&
    v.schemaVersion === 1 &&
    Boolean(v.data) &&
    Array.isArray(v.data?.settings) &&
    Array.isArray(v.data?.accounts) &&
    Array.isArray(v.data?.categories) &&
    Array.isArray(v.data?.transactions)
  );
}

export const backupService = {
  async exportBackup(): Promise<void> {
    const db = await getDb();
    const [settings, accounts, categories, transactions, templates, recurring] = await Promise.all([
      db.getAllAsync<SettingRow>('SELECT key, value FROM app_settings;'),
      db.getAllAsync<AccountRow>('SELECT * FROM accounts;'),
      db.getAllAsync<CategoryRow>('SELECT * FROM categories;'),
      db.getAllAsync<TransactionRow>('SELECT * FROM transactions;'),
      db.getAllAsync<TemplateRow>('SELECT * FROM transaction_templates;'),
      db.getAllAsync<RecurringRow>('SELECT * FROM recurring_rules;'),
    ]);

    const payload: BackupPayload = {
      app: 'Fino',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: { settings, accounts, categories, transactions, templates, recurring },
    };

    const file = new File(Paths.cache, `fino-backup-${new Date().toLocaleDateString('en-CA')}.json`);
    await file.write(JSON.stringify(payload, null, 2));

    if (await Sharing.isAvailableAsync()) {
      await runWithBiometricLockSuppressed(() =>
        Sharing.shareAsync(file.uri, {
          mimeType: 'application/json',
          dialogTitle: 'Save Fino Backup',
        }),
      );
    }
  },

  async pickBackup(): Promise<BackupPayload | null> {
    const result = await runWithBiometricLockSuppressed(() =>
      DocumentPicker.getDocumentAsync({
        type: ['application/json', 'public.json', '*/*'],
        copyToCacheDirectory: true,
      }),
    );

    if (result.canceled || !result.assets[0]) return null;

    const raw = await new File(result.assets[0].uri).text();
    const parsed: unknown = JSON.parse(raw);
    if (!isValidBackup(parsed)) {
      throw new Error("This file isn't a valid Fino backup.");
    }
    return parsed;
  },

  async restoreBackup(payload: BackupPayload): Promise<void> {
    const db = await getDb();
    const {
      settings,
      accounts,
      categories,
      transactions,
      templates = [],
      recurring = [],
    } = payload.data;

    await db.withTransactionAsync(async () => {
      await db.execAsync(
        'DELETE FROM recurring_rules; DELETE FROM transaction_templates; DELETE FROM transactions; DELETE FROM categories; DELETE FROM accounts; DELETE FROM app_settings;',
      );

      for (const s of settings) {
        await db.runAsync('INSERT INTO app_settings (key, value) VALUES (?, ?);', s.key, s.value);
      }

      const defaultCurrency =
        settings.find((s) => s.key === 'currency_symbol')?.value || '$';
      const defaultDecimals = Number.parseInt(
        settings.find((s) => s.key === 'currency_decimals')?.value ?? '2',
        10,
      );

      for (const a of accounts) {
        await db.runAsync(
          `INSERT INTO accounts (
            id, name, type, currency_code, currency_decimals, initial_balance_minor, icon, color, skin_uri, include_in_total, is_archived, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
          a.id,
          a.name,
          a.type,
          a.currency_code || defaultCurrency,
          typeof a.currency_decimals === 'number'
            ? a.currency_decimals
            : Number.isNaN(defaultDecimals)
              ? 2
              : defaultDecimals,
          a.initial_balance_minor,
          a.icon,
          a.color,
          existingSkinUri(a.skin_uri),
          a.include_in_total,
          a.is_archived,
          a.created_at,
          a.updated_at,
        );
      }

      for (const c of categories) {
        await db.runAsync(
          `INSERT INTO categories (
            id, name, type, icon, color, monthly_budget_minor, sort_order, is_archived, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
          c.id,
          c.name,
          c.type,
          c.icon,
          c.color,
          c.monthly_budget_minor ?? null,
          c.sort_order,
          c.is_archived,
          c.created_at,
        );
      }

      for (const t of transactions) {
        await db.runAsync(
          `INSERT INTO transactions (
            id, type, amount_minor, to_amount_minor, account_id, to_account_id, category_id, recurring_rule_id, note, transacted_at, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
          t.id,
          t.type,
          t.amount_minor,
          t.to_amount_minor ?? null,
          t.account_id,
          t.to_account_id,
          t.category_id,
          t.recurring_rule_id ?? null,
          t.note,
          t.transacted_at,
          t.created_at,
          t.updated_at,
        );
      }

      for (const tpl of templates) {
        await db.runAsync(
          `INSERT INTO transaction_templates (
            id, label, type, amount_minor, to_amount_minor, account_id, to_account_id, category_id, note, sort_order, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
          tpl.id,
          tpl.label,
          tpl.type,
          tpl.amount_minor,
          tpl.to_amount_minor ?? null,
          tpl.account_id,
          tpl.to_account_id,
          tpl.category_id,
          tpl.note,
          tpl.sort_order,
          tpl.created_at,
        );
      }

      for (const r of recurring) {
        await db.runAsync(
          `INSERT INTO recurring_rules (
            id, type, amount_minor, to_amount_minor, currency_code, currency_decimals,
            account_id, to_account_id, category_id, note, frequency, day_of_month, next_run_at, is_active, total_payments, paid_count, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
          r.id,
          r.type,
          r.amount_minor,
          r.to_amount_minor ?? null,
          r.currency_code ?? null,
          typeof r.currency_decimals === 'number' ? r.currency_decimals : null,
          r.account_id,
          r.to_account_id,
          r.category_id,
          r.note,
          r.frequency,
          r.day_of_month,
          r.next_run_at,
          r.is_active,
          typeof r.total_payments === 'number' ? r.total_payments : null,
          typeof r.paid_count === 'number' ? r.paid_count : 0,
          r.created_at,
        );
      }
    });

    dbEvents.emit('all');
  },
};
