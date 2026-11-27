import { router } from 'expo-router';
import React from 'react';
import { SectionList, Text, View } from 'react-native';

import { Button } from '@/shared/components/Button';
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
        contentContainerStyle={{ paddingBottom: 24, gap: 8 }}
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
          <View className="mt-2 flex-row items-center justify-between px-1 py-1">
            <Text className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {section.title}
            </Text>
            {section.expenseTotalMinor > 0 ? (
              <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                -{formatMoney(section.expenseTotalMinor, settings.currencySymbol, settings.currencyDecimals)}
              </Text>
            ) : null}
          </View>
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
          <View className="mt-8 items-center gap-3 px-6">
            <Text className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              No transactions yet
            </Text>
            <Text className="text-center text-sm text-zinc-500 dark:text-zinc-400">
              Tap the + button below to log your first expense, income, or transfer.
            </Text>
            <Button
              label="Log Transaction"
              onPress={() => router.push('/transaction/new')}
              className="mt-1"
            />
          </View>
        }
      />
    </ScreenContainer>
  );
}
