import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { getIconComponent } from '@/shared/constants/iconMap';
import { formatMoney } from '@/shared/utils/money';

import type { WalletWithBalance } from '../types/wallet.types';

interface WalletCardProps {
  wallet: WalletWithBalance;
  currencySymbol: string;
  currencyDecimals: number;
  hideBalances?: boolean;
  onPress?: () => void;
}

export function WalletCard({
  wallet,
  currencySymbol,
  currencyDecimals,
  hideBalances = false,
  onPress,
}: WalletCardProps) {
  const Icon = getIconComponent(wallet.icon);

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-between rounded-2xl border border-zinc-200 bg-white p-4 active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:active:bg-zinc-800"
    >
      <View className="flex-row items-center gap-3">
        <View
          className="h-11 w-11 items-center justify-center rounded-full"
          style={{ backgroundColor: `${wallet.color}20` }}
        >
          <Icon size={22} color={wallet.color} />
        </View>
        <View>
          <Text
            className={`text-base font-semibold ${
              wallet.isArchived
                ? 'text-zinc-400 line-through dark:text-zinc-500'
                : 'text-zinc-900 dark:text-zinc-100'
            }`}
          >
            {wallet.name}
          </Text>
          <Text className="text-xs capitalize text-zinc-500 dark:text-zinc-400">
            {wallet.type}
            {!wallet.includeInTotal ? ' · Excluded from total' : ''}
            {wallet.isArchived ? ' · Archived' : ''}
          </Text>
        </View>
      </View>

      <Text className="text-base font-bold text-zinc-900 dark:text-zinc-100">
        {hideBalances
          ? '••••'
          : formatMoney(wallet.currentBalanceMinor, currencySymbol, currencyDecimals)}
      </Text>
    </Pressable>
  );
}
