import { useLocalSearchParams } from 'expo-router';

import { WalletDetailScreen } from '@/features/wallets/screens/WalletDetailScreen';
import { WalletFormScreen } from '@/features/wallets/screens/WalletFormScreen';

export default function WalletDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!id || id === 'new') {
    return <WalletFormScreen />;
  }
  return <WalletDetailScreen accountId={id} />;
}
