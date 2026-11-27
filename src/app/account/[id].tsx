import { useLocalSearchParams } from 'expo-router';

import { WalletFormScreen } from '@/features/wallets/screens/WalletFormScreen';

export default function WalletFormRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <WalletFormScreen accountId={id} />;
}
