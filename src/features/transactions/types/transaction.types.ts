export type TransactionType = 'expense' | 'income' | 'transfer';

export interface Transaction {
  id: string;
  type: TransactionType;
  amountMinor: number;
  toAmountMinor: number | null;
  accountId: string;
  toAccountId: string | null;
  categoryId: string | null;
  recurringRuleId?: string | null;
  note: string | null;
  transactedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionWithDetails extends Transaction {
  accountName: string;
  accountCurrencyCode: string;
  accountCurrencyDecimals: number;
  toAccountName: string | null;
  toAccountCurrencyCode: string | null;
  toAccountCurrencyDecimals: number | null;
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
  toAmountMinor?: number | null;
  accountId: string;
  toAccountId: string | null;
  categoryId: string | null;
  recurringRuleId?: string | null;
  note: string | null;
  transactedAt: string;
}

export interface HomeSummary {
  todayExpenseMinor: number;
  monthExpenseMinor: number;
  netTotalMinor: number;
}

export type DateFilterPreset = 'all' | 'today' | 'week' | 'month';

export interface TransactionFilters {
  query: string;
  type: TransactionType | 'all';
  accountId: string | null;
  categoryId: string | null;
  datePreset: DateFilterPreset;
}
