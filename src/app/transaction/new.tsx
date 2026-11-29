import { useLocalSearchParams } from 'expo-router';

import { TransactionForm } from '@/features/transactions/components/TransactionForm';
import type { TransactionType } from '@/features/transactions/types/transaction.types';

export default function NewTransactionRoute() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const initialType: TransactionType | undefined =
    type === 'expense' || type === 'income' || type === 'transfer' ? type : undefined;

  return <TransactionForm initialType={initialType} />;
}
