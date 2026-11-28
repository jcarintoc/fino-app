import { useLocalSearchParams } from 'expo-router';

import { WalletFormScreen } from '@/features/wallets/screens/WalletFormScreen';

export default function EditWalletRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <WalletFormScreen accountId={id} />;
}
