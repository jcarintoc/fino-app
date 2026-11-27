import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/shared/components/PlaceholderScreen';

export default function EditTransactionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PlaceholderScreen title="Edit Transaction" subtitle={id ?? ''} showClose />;
}
