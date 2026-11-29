import { useLocalSearchParams } from 'expo-router';

import { TransactionDetailScreen } from '@/features/transactions/screens/TransactionDetailScreen';

export default function TransactionDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!id) return null;
  return <TransactionDetailScreen transactionId={id} />;
}
