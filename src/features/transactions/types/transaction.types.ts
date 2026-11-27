export type TransactionType = 'expense' | 'income' | 'transfer';

export interface Transaction {
  id: string;
  type: TransactionType;
  amountMinor: number;
  accountId: string;
  toAccountId: string | null;
  categoryId: string | null;
  note: string | null;
  transactedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionWithDetails extends Transaction {
  accountName: string;
  toAccountName: string | null;
  categoryName: string | null;
  categoryIcon: string | null;
  categoryColor: string | null;
}

export interface DailyTransactionGroup {
  dateKey: string;
  label: string;
  expenseTotalMinor: number;
  items: TransactionWithDetails[];
}

export interface TransactionInput {
  type: TransactionType;
  amountMinor: number;
  accountId: string;
  toAccountId: string | null;
  categoryId: string | null;
  note: string | null;
  transactedAt: string;
}

export interface HomeSummary {
  todayExpenseMinor: number;
  monthExpenseMinor: number;
  netTotalMinor: number;
}
