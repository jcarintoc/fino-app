import { IconArrowsLeftRight } from '@tabler/icons-react-native';
import React from 'react';
import { useColorScheme } from 'react-native';

import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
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
  const isDark = useColorScheme() === 'dark';
  const isTransfer = transaction.type === 'transfer';
  const iconColor = isDark ? '#F4F4F5' : '#18181B';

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
      ? 'text-primary'
      : transaction.type === 'transfer'
        ? 'text-info'
        : 'text-foreground';

  return (
    <Pressable
      onPress={onPress}
      className="rounded-2xl border border-border bg-card px-3.5 py-3 data-[active=true]:bg-muted"
    >
      <HStack space="md" className="items-center justify-between">
        <HStack space="md" className="flex-1 items-center pr-2">
          <Box className="h-11 w-11 items-center justify-center rounded-2xl bg-muted">
            {isTransfer ? (
              <IconArrowsLeftRight size={20} color={iconColor} />
            ) : (
              <DbIcon name={transaction.categoryIcon ?? 'tag'} size={20} color={iconColor} />
            )}
          </Box>
          <VStack className="flex-1">
            <Text size="sm" bold isTruncated numberOfLines={1} className="text-foreground">
              {title}
            </Text>
            <Text
              size="xs"
              isTruncated
              numberOfLines={1}
              className="mt-0.5 text-muted-foreground"
            >
              {subtitle}
            </Text>
          </VStack>
        </HStack>

        <Text size="sm" bold className={amountColor}>
          {formatSignedMoney(
            transaction.amountMinor,
            transaction.type,
            currencySymbol,
            currencyDecimals,
          )}
        </Text>
      </HStack>
    </Pressable>
  );
}
