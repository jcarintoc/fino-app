import { IconPlus } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/shared/components/Card';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { useSettings } from '@/shared/hooks/useSettings';
import { formatMoney } from '@/shared/utils/money';

import { WalletCard } from '../components/WalletCard';
import { useWallets } from '../hooks/useWallets';

export function WalletsScreen() {
  const [showArchived, setShowArchived] = useState(false);
  const { wallets, netTotalMinor } = useWallets({ includeArchived: showArchived });
  const { settings: { currencySymbol, currencyDecimals, hideBalances } } = useSettings();

  const activeWallets = wallets.filter((w) => !w.isArchived);
  const archivedWallets = wallets.filter((w) => w.isArchived);

  return (
    <ScreenContainer scrollable contentClassName="gap-4">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Wallets
        </Text>
        <Pressable
          onPress={() => router.push('/account/new')}
          className="flex-row items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 active:bg-emerald-700 dark:bg-emerald-500"
        >
          <IconPlus size={16} color="#FFFFFF" />
          <Text className="text-xs font-semibold text-white">Add Wallet</Text>
        </Pressable>
      </View>

      <Card className="bg-emerald-600 dark:bg-emerald-700 border-0">
        <Text className="text-xs font-medium uppercase tracking-wider text-emerald-100">
          Total Net Balance
        </Text>
        <Text className="mt-1 text-3xl font-bold text-white">
          {hideBalances
            ? '••••••'
            : formatMoney(netTotalMinor, currencySymbol, currencyDecimals)}
        </Text>
      </Card>

      <View className="gap-2.5">
        {activeWallets.map((wallet) => (
          <WalletCard
            key={wallet.id}
            wallet={wallet}
            currencySymbol={currencySymbol}
            currencyDecimals={currencyDecimals}
            hideBalances={hideBalances}
            onPress={() => router.push(`/account/${wallet.id}`)}
          />
        ))}
      </View>

      <Pressable
        onPress={() => setShowArchived((v) => !v)}
        className="items-center py-2"
      >
        <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {showArchived ? 'Hide archived wallets' : 'Show archived wallets'}
        </Text>
      </Pressable>

      {showArchived && archivedWallets.length > 0 ? (
        <View className="gap-2.5">
          {archivedWallets.map((wallet) => (
            <WalletCard
              key={wallet.id}
              wallet={wallet}
              currencySymbol={currencySymbol}
              currencyDecimals={currencyDecimals}
              hideBalances={hideBalances}
              onPress={() => router.push(`/account/${wallet.id}`)}
            />
          ))}
        </View>
      ) : null}
    </ScreenContainer>
  );
}
