import { getDb } from './client';
import { seedDatabase } from './seed';

const SCHEMA_V1_SQL = `
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('cash', 'bank', 'card', 'ewallet', 'savings')),
  initial_balance_minor INTEGER NOT NULL DEFAULT 0,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  include_in_total INTEGER NOT NULL DEFAULT 1,
  is_archived INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('expense', 'income')),
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_archived INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK(type IN ('expense', 'income', 'transfer')),
  amount_minor INTEGER NOT NULL CHECK(amount_minor > 0),
  account_id TEXT NOT NULL REFERENCES accounts(id),
  to_account_id TEXT NULL REFERENCES accounts(id),
  category_id TEXT NULL REFERENCES categories(id),
  note TEXT NULL,
  transacted_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_txn_transacted_at ON transactions(transacted_at DESC);
CREATE INDEX IF NOT EXISTS idx_txn_account_id ON transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_txn_to_account_id ON transactions(to_account_id);
CREATE INDEX IF NOT EXISTS idx_txn_category_id ON transactions(category_id);
`;

let initPromise: Promise<void> | null = null;

/**
 * Runs pending schema migrations using PRAGMA user_version and seeds starter data on first launch.
 */
export async function initializeDatabase(): Promise<void> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const db = await getDb();
    const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
    const currentVersion = row?.user_version ?? 0;

    if (currentVersion < 1) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(SCHEMA_V1_SQL);
        await db.execAsync('PRAGMA user_version = 1;');
      });
    }

    if (currentVersion < 2) {
      await db.withTransactionAsync(async () => {
        const symbolRow = await db.getFirstAsync<{ value: string }>(
          "SELECT value FROM app_settings WHERE key = 'currency_symbol';",
        );
        const decimalsRow = await db.getFirstAsync<{ value: string }>(
          "SELECT value FROM app_settings WHERE key = 'currency_decimals';",
        );
        const defaultCurrency = symbolRow?.value?.trim() || '$';
        const parsedDecimals = Number.parseInt(decimalsRow?.value ?? '2', 10);
        const defaultDecimals = Number.isNaN(parsedDecimals) ? 2 : parsedDecimals;

        await db.execAsync(`
          ALTER TABLE accounts ADD COLUMN currency_code TEXT NOT NULL DEFAULT '$';
          ALTER TABLE accounts ADD COLUMN currency_decimals INTEGER NOT NULL DEFAULT 2;
          ALTER TABLE transactions ADD COLUMN to_amount_minor INTEGER NULL;
        `);
        await db.runAsync(
          'UPDATE accounts SET currency_code = ?, currency_decimals = ?;',
          defaultCurrency,
          defaultDecimals,
        );
        await db.execAsync('PRAGMA user_version = 2;');
      });
    }

    if (currentVersion < 3) {
      await db.withTransactionAsync(async () => {
        await db.execAsync('ALTER TABLE accounts ADD COLUMN skin_uri TEXT NULL;');
        await db.execAsync('PRAGMA user_version = 3;');
      });
    }

    if (currentVersion < 4) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(`
          CREATE TABLE IF NOT EXISTS transaction_templates (
            id TEXT PRIMARY KEY,
            label TEXT NOT NULL,
            type TEXT NOT NULL CHECK(type IN ('expense', 'income', 'transfer')),
            amount_minor INTEGER NOT NULL CHECK(amount_minor > 0),
            to_amount_minor INTEGER NULL,
            account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
            to_account_id TEXT NULL REFERENCES accounts(id) ON DELETE CASCADE,
            category_id TEXT NULL REFERENCES categories(id) ON DELETE SET NULL,
            note TEXT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
          );
          PRAGMA user_version = 4;
        `);
      });
    }

    if (currentVersion < 5) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(`
          ALTER TABLE categories ADD COLUMN monthly_budget_minor INTEGER NULL;
          PRAGMA user_version = 5;
        `);
      });
    }

    if (currentVersion < 6) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(`
          CREATE TABLE IF NOT EXISTS recurring_rules (
            id TEXT PRIMARY KEY,
            type TEXT NOT NULL CHECK(type IN ('expense', 'income', 'transfer')),
            amount_minor INTEGER NOT NULL CHECK(amount_minor > 0),
            to_amount_minor INTEGER NULL,
            account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
            to_account_id TEXT NULL REFERENCES accounts(id) ON DELETE CASCADE,
            category_id TEXT NULL REFERENCES categories(id) ON DELETE SET NULL,
            note TEXT NULL,
            frequency TEXT NOT NULL CHECK(frequency IN ('daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly')),
            day_of_month INTEGER NULL,
            next_run_at TEXT NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL
          );
          PRAGMA user_version = 6;
        `);
      });
    }

    if (currentVersion < 7) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(`
          ALTER TABLE recurring_rules ADD COLUMN currency_code TEXT NULL;
          ALTER TABLE recurring_rules ADD COLUMN currency_decimals INTEGER NULL;
          PRAGMA user_version = 7;
        `);
      });
    }

    if (currentVersion < 8) {
      const legacyToEmoji: [string, string][] = [
        ['food', '🍔'],
        ['groceries', '🛒'],
        ['transport', '🚗'],
        ['bills', '🧾'],
        ['shopping', '🛍️'],
        ['health', '💊'],
        ['entertainment', '🎬'],
        ['salary', '💰'],
        ['freelance', '💻'],
        ['gift', '🎁'],
      ];
      await db.withTransactionAsync(async () => {
        for (const [legacyKey, emoji] of legacyToEmoji) {
          await db.runAsync('UPDATE categories SET icon = ? WHERE icon = ?;', emoji, legacyKey);
        }
        await db.execAsync('PRAGMA user_version = 8;');
      });
    }

    if (currentVersion < 9) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(`
          ALTER TABLE recurring_rules ADD COLUMN total_payments INTEGER NULL;
          ALTER TABLE recurring_rules ADD COLUMN paid_count INTEGER NOT NULL DEFAULT 0;
          PRAGMA user_version = 9;
        `);
      });
    }

    if (currentVersion < 10) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(`
          ALTER TABLE transactions ADD COLUMN recurring_rule_id TEXT NULL REFERENCES recurring_rules(id) ON DELETE SET NULL;
          CREATE INDEX IF NOT EXISTS idx_txn_recurring_rule_id ON transactions(recurring_rule_id);
          PRAGMA user_version = 10;
        `);
      });
    }

    await seedDatabase(db);
  })();

  return initPromise;
}
