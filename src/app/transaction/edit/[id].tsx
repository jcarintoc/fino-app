import { useLocalSearchParams } from 'expo-router';

import { TransactionForm } from '@/features/transactions/components/TransactionForm';

export default function EditTransactionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TransactionForm transactionId={id} />;
}
