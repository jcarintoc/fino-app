import { router } from 'expo-router';
import React from 'react';
import { SectionList } from 'react-native';

import { Button, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { useSettings } from '@/shared/hooks/useSettings';
import { formatMoney } from '@/shared/utils/money';

import { DailySummaryHeader } from '../components/DailySummaryHeader';
import { TransactionRow } from '../components/TransactionRow';
import { useTransactions } from '../hooks/useTransactions';

export function TransactionsFeedScreen() {
  const { groups, summary } = useTransactions();
  const { settings, updateSetting } = useSettings();

  const sections = groups.map((g) => ({
    title: g.label,
    expenseTotalMinor: g.expenseTotalMinor,
    data: g.items,
  }));

  return (
    <ScreenContainer>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 104, gap: 8 }}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <DailySummaryHeader
            summary={summary}
            currencySymbol={settings.currencySymbol}
            currencyDecimals={settings.currencyDecimals}
            hideBalances={settings.hideBalances}
            onToggleHide={() =>
              updateSetting('hide_balances', settings.hideBalances ? '0' : '1')
            }
          />
        }
        renderSectionHeader={({ section }) => (
          <HStack className="mt-2 items-center justify-between px-1 py-1">
            <Text
              size="xs"
              bold
              className="uppercase tracking-wider text-muted-foreground"
            >
              {section.title}
            </Text>
            {section.expenseTotalMinor > 0 ? (
              <Text size="xs" className="font-medium text-muted-foreground">
                -{formatMoney(section.expenseTotalMinor, settings.currencySymbol, settings.currencyDecimals)}
              </Text>
            ) : null}
          </HStack>
        )}
        renderItem={({ item }) => (
          <TransactionRow
            transaction={item}
            currencySymbol={settings.currencySymbol}
            currencyDecimals={settings.currencyDecimals}
            onPress={() => router.push(`/transaction/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <VStack space="md" className="mt-8 items-center px-6">
            <Heading size="md" className="text-foreground">
              No transactions yet
            </Heading>
            <Text size="sm" className="text-center text-muted-foreground">
              Tap the + button below to log your first expense, income, or transfer.
            </Text>
            <Button
              size="lg"
              onPress={() => router.push('/transaction/new')}
              className="mt-1 rounded-xl"
            >
              <ButtonText>Log Transaction</ButtonText>
            </Button>
          </VStack>
        }
      />
    </ScreenContainer>
  );
}
