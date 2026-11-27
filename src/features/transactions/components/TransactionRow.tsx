import { IconArrowsLeftRight } from '@tabler/icons-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { DbIcon } from '@/shared/constants/iconMap';
import { formatTime } from '@/shared/utils/date';
import { formatSignedMoney } from '@/shared/utils/money';

import type { TransactionWithDetails } from '../types/transaction.types';

interface TransactionRowProps {
  transaction: TransactionWithDetails;
  currencySymbol: string;
  currencyDecimals: number;
  onPress: () => void;
}

export function TransactionRow({
  transaction,
  currencySymbol,
  currencyDecimals,
  onPress,
}: TransactionRowProps) {
  const isTransfer = transaction.type === 'transfer';
  const iconColor = isTransfer ? '#3B82F6' : transaction.categoryColor ?? '#64748B';

  const title = isTransfer
    ? `${transaction.accountName} → ${transaction.toAccountName ?? 'Wallet'}`
    : transaction.categoryName ?? 'Uncategorized';

  const subtitle = isTransfer
    ? transaction.note || formatTime(transaction.transactedAt)
    : [transaction.note, transaction.accountName, formatTime(transaction.transactedAt)]
        .filter(Boolean)
        .join(' · ');

  const amountColor =
    transaction.type === 'income'
      ? 'text-emerald-600 dark:text-emerald-400'
      : transaction.type === 'transfer'
        ? 'text-blue-600 dark:text-blue-400'
        : 'text-zinc-900 dark:text-zinc-100';

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-between rounded-2xl border border-zinc-200 bg-white px-3.5 py-3 active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:active:bg-zinc-800"
    >
      <View className="flex-1 flex-row items-center gap-3 pr-2">
        <View
          className="h-10 w-10 items-center justify-center rounded-full"
          style={{ backgroundColor: `${iconColor}20` }}
        >
          {isTransfer ? (
            <IconArrowsLeftRight size={20} color={iconColor} />
          ) : (
            <DbIcon name={transaction.categoryIcon ?? 'tag'} size={20} color={iconColor} />
          )}
        </View>
        <View className="flex-1">
          <Text numberOfLines={1} className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {title}
          </Text>
          <Text numberOfLines={1} className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {subtitle}
          </Text>
        </View>
      </View>

      <Text className={`text-sm font-bold ${amountColor}`}>
        {formatSignedMoney(
          transaction.amountMinor,
          transaction.type,
          currencySymbol,
          currencyDecimals,
        )}
      </Text>
    </Pressable>
  );
}
