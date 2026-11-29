import { useLocalSearchParams } from 'expo-router';

import { SubscriptionDetailScreen } from '@/features/settings/screens/SubscriptionDetailScreen';

export default function SubscriptionDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!id) return null;
  return <SubscriptionDetailScreen subscriptionId={id} />;
}
