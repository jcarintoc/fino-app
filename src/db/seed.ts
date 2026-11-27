import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

interface DefaultCategorySeed {
  name: string;
  type: 'expense' | 'income';
  icon: string;
  color: string;
  sortOrder: number;
}

const DEFAULT_CATEGORIES: DefaultCategorySeed[] = [
  { name: 'Food & Dining', type: 'expense', icon: 'food', color: '#F59E0B', sortOrder: 1 },
  { name: 'Groceries', type: 'expense', icon: 'groceries', color: '#10B981', sortOrder: 2 },
  { name: 'Transport', type: 'expense', icon: 'transport', color: '#3B82F6', sortOrder: 3 },
  { name: 'Bills & Utilities', type: 'expense', icon: 'bills', color: '#EF4444', sortOrder: 4 },
  { name: 'Shopping', type: 'expense', icon: 'shopping', color: '#EC4899', sortOrder: 5 },
  { name: 'Health', type: 'expense', icon: 'health', color: '#06B6D4', sortOrder: 6 },
  { name: 'Entertainment', type: 'expense', icon: 'entertainment', color: '#8B5CF6', sortOrder: 7 },
  { name: 'Salary', type: 'income', icon: 'salary', color: '#10B981', sortOrder: 1 },
  { name: 'Freelance', type: 'income', icon: 'freelance', color: '#3B82F6', sortOrder: 2 },
  { name: 'Gift & Other', type: 'income', icon: 'gift', color: '#8B5CF6', sortOrder: 3 },
];

/**
 * Populates default settings, a starter Cash wallet, and default categories if tables are empty.
 */
export async function seedDatabase(db: SQLiteDatabase): Promise<void> {
  const now = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    const accountCount = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM accounts;',
    );

    let cashAccountId: string | null = null;
    if ((accountCount?.count ?? 0) === 0) {
      cashAccountId = Crypto.randomUUID();
      await db.runAsync(
        `INSERT INTO accounts (
          id, name, type, initial_balance_minor, icon, color, include_in_total, is_archived, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        cashAccountId,
        'Cash',
        'cash',
        0,
        'cash',
        '#10B981',
        1,
        0,
        now,
        now,
      );
    }

    const categoryCount = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM categories;',
    );

    if ((categoryCount?.count ?? 0) === 0) {
      for (const cat of DEFAULT_CATEGORIES) {
        await db.runAsync(
          `INSERT INTO categories (
            id, name, type, icon, color, sort_order, is_archived, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
          Crypto.randomUUID(),
          cat.name,
          cat.type,
          cat.icon,
          cat.color,
          cat.sortOrder,
          0,
          now,
        );
      }
    }

    const defaultSettings: [string, string][] = [
      ['currency_symbol', '$'],
      ['currency_decimals', '2'],
      ['hide_balances', '0'],
    ];

    if (cashAccountId) {
      defaultSettings.push(['last_account_id', cashAccountId]);
    }

    for (const [key, value] of defaultSettings) {
      await db.runAsync(
        'INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?);',
        key,
        value,
      );
    }
  });
}
