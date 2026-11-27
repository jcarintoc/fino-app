import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/shared/components/PlaceholderScreen';

export default function WalletFormRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <PlaceholderScreen
      title={id && id !== 'new' ? 'Edit Wallet' : 'New Wallet'}
      showClose
    />
  );
}
