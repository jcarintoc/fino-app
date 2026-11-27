import { getDb } from '@/db/client';
import { getMonthBounds } from '@/shared/utils/date';

export interface CategoryBreakdownItem {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  totalMinor: number;
  percentage: number;
}

export interface MonthlyBreakdown {
  totalExpenseMinor: number;
  categories: CategoryBreakdownItem[];
}

export interface CategoryTransactionItem {
  id: string;
  amountMinor: number;
  accountName: string;
  note: string | null;
  transactedAt: string;
}

export const analyticsRepo = {
  async getMonthlyBreakdown(year: number, monthIndex: number): Promise<MonthlyBreakdown> {
    const db = await getDb();
    const { startIso, endIso } = getMonthBounds(year, monthIndex);

    const rows = await db.getAllAsync<{
      category_id: string;
      category_name: string;
      category_icon: string;
      category_color: string;
      total_minor: number;
    }>(
      `SELECT
        c.id AS category_id,
        c.name AS category_name,
        c.icon AS category_icon,
        c.color AS category_color,
        SUM(t.amount_minor) AS total_minor
      FROM transactions t
      JOIN categories c ON c.id = t.category_id
      WHERE t.type = 'expense'
        AND t.transacted_at >= ?
        AND t.transacted_at < ?
      GROUP BY c.id
      ORDER BY total_minor DESC;`,
      startIso,
      endIso,
    );

    const totalExpenseMinor = rows.reduce((sum, r) => sum + r.total_minor, 0);

    return {
      totalExpenseMinor,
      categories: rows.map((r) => ({
        categoryId: r.category_id,
        categoryName: r.category_name,
        categoryIcon: r.category_icon,
        categoryColor: r.category_color,
        totalMinor: r.total_minor,
        percentage: totalExpenseMinor > 0 ? Math.round((r.total_minor / totalExpenseMinor) * 100) : 0,
      })),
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
      note: string | null;
      transacted_at: string;
    }>(
      `SELECT
        t.id,
        t.amount_minor,
        a.name AS account_name,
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
      note: r.note,
      transactedAt: r.transacted_at,
    }));
  },
};
