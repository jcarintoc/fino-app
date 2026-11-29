import { IconPencil, IconTransfer, IconTrash } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Badge, BadgeText } from '@/components/ui/badge';
import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Divider } from '@/components/ui/divider';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { SettingsGroup, SettingsHeader } from '@/features/settings/components/SettingsList';
import { DualMoneyText } from '@/shared/components/DualMoneyText';
import { EntityIcon } from '@/shared/components/EntityIcon';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { dbEvents } from '@/shared/events/dbEvents';
import { useSettings } from '@/shared/hooks/useSettings';
import { formatTime, getDayLabel, toLocalDateKey } from '@/shared/utils/date';
import { formatMoney } from '@/shared/utils/money';

import { transactionRepo } from '../api/transactionRepo';
import type { TransactionWithDetails } from '../types/transaction.types';

interface TransactionDetailScreenProps {
  transactionId: string;
}

const TYPE_LABELS = {
  expense: 'Expense',
  income: 'Income',
  transfer: 'Transfer',
} as const;

export function TransactionDetailScreen({
  transactionId,
}: TransactionDetailScreenProps) {
  const { settings } = useSettings();
  const [txn, setTxn] = useState<TransactionWithDetails | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const reload = useCallback(async () => {
    const found = await transactionRepo.getDetailById(transactionId);
    setTxn(found);
    setLoaded(true);
  }, [transactionId]);

  useEffect(() => {
    void Promise.resolve().then(reload);
    return dbEvents.subscribe('transactions', reload);
  }, [reload]);

  if (loaded && !txn) {
    return (
      <ScreenContainer contentClassName="gap-6">
        <SettingsHeader title="Transaction" />
        <Card size="sm" className="items-center gap-2 rounded-2xl px-6 py-10">
          <Text size="sm" bold className="text-foreground">
            Transaction not found
          </Text>
          <Text size="xs" className="text-center text-muted-foreground">
            It may have been deleted.
          </Text>
        </Card>
      </ScreenContainer>
    );
  }

  if (!txn) {
    return <ScreenContainer>{null}</ScreenContainer>;
  }

  const isTransfer = txn.type === 'transfer';
  const title = isTransfer
    ? `${txn.accountName} → ${txn.toAccountName ?? 'Wallet'}`
    : (txn.categoryName ?? 'Uncategorized');

  const amountColor =
    txn.type === 'income'
      ? 'text-success'
      : isTransfer
        ? 'text-info'
        : 'text-destructive';

  const dateLabel = `${getDayLabel(toLocalDateKey(txn.transactedAt))} · ${formatTime(txn.transactedAt)}`;
  const details: readonly (readonly [string, string])[] = [
    ['Date & time', dateLabel],
    ...(isTransfer
      ? ([
          ['From', txn.accountName],
          ['To', txn.toAccountName ?? 'Wallet'],
        ] as const)
      : ([
          ['Wallet', txn.accountName],
          ['Category', txn.categoryName ?? 'Uncategorized'],
        ] as const)),
    ...(txn.note ? [['Note', txn.note] as const] : []),
  ];

  return (
    <ScreenContainer scrollable contentClassName="gap-6 pb-8">
      <SettingsHeader
        title="Transaction"
        right={
          <Button
            variant="outline"
            size="sm"
            onPress={() => router.push(`/transaction/edit/${txn.id}`)}
            className="rounded-full px-3.5"
          >
            <ButtonIcon as={IconPencil} />
            <ButtonText>Edit</ButtonText>
          </Button>
        }
      />

      <Card size="sm" className="gap-5 rounded-2xl p-5">
        <HStack className="items-center justify-between">
          <HStack space="md" className="flex-1 items-center pr-3">
            <Box className="h-11 w-11 items-center justify-center rounded-2xl bg-muted">
              {isTransfer ? (
                <Icon as={IconTransfer} size="md" className="text-foreground" />
              ) : (
                <EntityIcon
                  icon={txn.categoryIcon ?? 'tag'}
                  fallbackEmoji="🏷️"
                  iconSize="md"
                  emojiSize="lg"
                />
              )}
            </Box>
            <VStack className="flex-1 gap-0.5">
              <Text size="lg" bold className="text-foreground" numberOfLines={1}>
                {title}
              </Text>
              <Text size="xs" className="text-muted-foreground" numberOfLines={1}>
                {dateLabel}
              </Text>
            </VStack>
          </HStack>

          <Badge variant="secondary">
            <BadgeText>{TYPE_LABELS[txn.type]}</BadgeText>
          </Badge>
        </HStack>

        <Divider />

        {isTransfer &&
        txn.toAmountMinor !== null &&
        txn.toAmountMinor !== undefined &&
        txn.toAccountCurrencyCode ? (
          <VStack className="gap-1">
            <Text size="3xl" bold className={`tabular-nums ${amountColor}`}>
              {formatMoney(
                txn.amountMinor,
                txn.accountCurrencyCode,
                txn.accountCurrencyDecimals,
              )}
            </Text>
            <Text size="sm" className="tabular-nums text-muted-foreground">
              →{' '}
              {formatMoney(
                txn.toAmountMinor,
                txn.toAccountCurrencyCode,
                txn.toAccountCurrencyDecimals ?? 2,
              )}
            </Text>
          </VStack>
        ) : (
          <DualMoneyText
            amountMinor={txn.amountMinor}
            currencySymbol={txn.accountCurrencyCode}
            currencyDecimals={txn.accountCurrencyDecimals}
            settings={settings}
            type={txn.type}
            hideBalances={settings.hideBalances}
            align="left"
            primarySize="3xl"
            primaryClassName={amountColor}
          />
        )}
      </Card>

      <SettingsGroup title="Details">
        {details.map(([label, value]) => (
          <HStack
            key={label}
            className="min-h-[50px] items-center justify-between gap-4 px-4 py-3"
          >
            <Text size="sm" className="text-muted-foreground">
              {label}
            </Text>
            <Text
              size="sm"
              bold
              numberOfLines={2}
              className="flex-1 text-right text-foreground"
            >
              {value}
            </Text>
          </HStack>
        ))}
      </SettingsGroup>

      <Button
        variant="ghost"
        size="default"
        onPress={() => setDeleteOpen(true)}
        className="rounded-2xl"
      >
        <ButtonIcon as={IconTrash} className="text-destructive" />
        <ButtonText className="text-destructive">Delete transaction</ButtonText>
      </Button>

      <AlertDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading size="md" bold className="text-foreground">
              Delete transaction?
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="py-3">
            <Text size="sm" className="text-muted-foreground">
              This will update your wallet balance and cannot be undone.
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <HStack space="sm" className="w-full justify-end">
              <Button variant="outline" size="sm" onPress={() => setDeleteOpen(false)}>
                <ButtonText>Cancel</ButtonText>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onPress={async () => {
                  await transactionRepo.remove(txn.id);
                  setDeleteOpen(false);
                  router.back();
                }}
              >
                <ButtonText>Delete</ButtonText>
              </Button>
            </HStack>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ScreenContainer>
  );
}
