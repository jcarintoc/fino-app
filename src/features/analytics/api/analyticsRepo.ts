import { getDb } from '@/db/client';
import type { AppSettings } from '@/shared/hooks/useSettings';
import { getMonthBounds } from '@/shared/utils/date';
import { convertBetweenCurrencies } from '@/shared/utils/money';

export interface CategoryBreakdownItem {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  totalMinor: number;
  percentage: number;
  budgetMinor: number | null;
  budgetPercentage: number | null;
  isOverBudget: boolean;
}

export interface MonthlyBreakdown {
  totalExpenseMinor: number;
  categories: CategoryBreakdownItem[];
}

export interface CategoryTransactionItem {
  id: string;
  amountMinor: number;
  accountName: string;
  accountCurrencyCode: string;
  accountCurrencyDecimals: number;
  note: string | null;
  transactedAt: string;
}

export const analyticsRepo = {
  async getMonthlyBreakdown(
    year: number,
    monthIndex: number,
    settings: AppSettings,
  ): Promise<MonthlyBreakdown> {
    const db = await getDb();
    const { startIso, endIso } = getMonthBounds(year, monthIndex);

    const rows = await db.getAllAsync<{
      category_id: string;
      category_name: string;
      category_icon: string;
      category_color: string;
      monthly_budget_minor: number | null;
      currency_code: string;
      currency_decimals: number;
      total_minor: number;
    }>(
      `SELECT
        c.id AS category_id,
        c.name AS category_name,
        c.icon AS category_icon,
        c.color AS category_color,
        c.monthly_budget_minor AS monthly_budget_minor,
        a.currency_code AS currency_code,
        a.currency_decimals AS currency_decimals,
        SUM(t.amount_minor) AS total_minor
      FROM transactions t
      JOIN categories c ON c.id = t.category_id
      JOIN accounts a ON a.id = t.account_id
      WHERE t.type = 'expense'
        AND t.transacted_at >= ?
        AND t.transacted_at < ?
      GROUP BY c.id, a.currency_code, a.currency_decimals;`,
      startIso,
      endIso,
    );

    const categoryMap = new Map<
      string,
      Omit<CategoryBreakdownItem, 'percentage' | 'budgetPercentage' | 'isOverBudget'>
    >();

    for (const r of rows) {
      const converted = convertBetweenCurrencies(
        r.total_minor,
        r.currency_code || settings.currencySymbol,
        typeof r.currency_decimals === 'number' ? r.currency_decimals : 2,
        settings.currencySymbol,
        settings.currencyDecimals,
        settings,
      );
      const amount = converted ?? r.total_minor;
      const budgetMinor =
        r.monthly_budget_minor && r.monthly_budget_minor > 0 ? r.monthly_budget_minor : null;
      const existing = categoryMap.get(r.category_id);
      if (existing) {
        existing.totalMinor += amount;
      } else {
        categoryMap.set(r.category_id, {
          categoryId: r.category_id,
          categoryName: r.category_name,
          categoryIcon: r.category_icon,
          categoryColor: r.category_color,
          totalMinor: amount,
          budgetMinor,
        });
      }
    }

    const budgetedRows = await db.getAllAsync<{
      id: string;
      name: string;
      icon: string;
      color: string;
      monthly_budget_minor: number;
    }>(
      `SELECT id, name, icon, color, monthly_budget_minor
       FROM categories
       WHERE type = 'expense'
         AND is_archived = 0
         AND monthly_budget_minor IS NOT NULL
         AND monthly_budget_minor > 0;`,
    );

    for (const b of budgetedRows) {
      if (!categoryMap.has(b.id)) {
        categoryMap.set(b.id, {
          categoryId: b.id,
          categoryName: b.name,
          categoryIcon: b.icon,
          categoryColor: b.color,
          totalMinor: 0,
          budgetMinor: b.monthly_budget_minor,
        });
      }
    }

    const categoriesSorted = Array.from(categoryMap.values()).sort(
      (a, b) => b.totalMinor - a.totalMinor,
    );
    const totalExpenseMinor = categoriesSorted.reduce((sum, c) => sum + c.totalMinor, 0);

    return {
      totalExpenseMinor,
      categories: categoriesSorted.map((c) => {
        const budgetPercentage =
          c.budgetMinor !== null ? Math.round((c.totalMinor / c.budgetMinor) * 100) : null;
        return {
          ...c,
          percentage:
            totalExpenseMinor > 0 ? Math.round((c.totalMinor / totalExpenseMinor) * 100) : 0,
          budgetPercentage,
          isOverBudget: c.budgetMinor !== null && c.totalMinor > c.budgetMinor,
        };
      }),
    };
  },

  async listCategoryTransactions(
    year: number,
    monthIndex: number,
    categoryId: string,
  ): Promise<CategoryTransactionItem[]> {
    const db = await getDb();
    const { startIso, endIso } = getMonthBounds(year, monthIndex);

    const rows = await db.getAllAsync<{
      id: string;
      amount_minor: number;
      account_name: string;
      currency_code: string;
      currency_decimals: number;
      note: string | null;
      transacted_at: string;
    }>(
      `SELECT
        t.id,
        t.amount_minor,
        a.name AS account_name,
        a.currency_code AS currency_code,
        a.currency_decimals AS currency_decimals,
        t.note,
        t.transacted_at
      FROM transactions t
      JOIN accounts a ON a.id = t.account_id
      WHERE t.type = 'expense'
        AND t.category_id = ?
        AND t.transacted_at >= ?
        AND t.transacted_at < ?
      ORDER BY t.transacted_at DESC;`,
      categoryId,
      startIso,
      endIso,
    );

    return rows.map((r) => ({
      id: r.id,
      amountMinor: r.amount_minor,
      accountName: r.account_name,
      accountCurrencyCode: r.currency_code || '$',
      accountCurrencyDecimals: typeof r.currency_decimals === 'number' ? r.currency_decimals : 2,
      note: r.note,
      transactedAt: r.transacted_at,
    }));
  },
};
