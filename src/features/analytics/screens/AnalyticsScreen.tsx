import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/shared/components/Card';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { useSettings } from '@/shared/hooks/useSettings';
import { formatTime, getDayLabel, toLocalDateKey } from '@/shared/utils/date';
import { formatMoney } from '@/shared/utils/money';

import { CategoryProgressBar } from '../components/CategoryProgressBar';
import { useMonthlyAnalytics } from '../hooks/useMonthlyAnalytics';

export function AnalyticsScreen() {
  const {
    year,
    monthIndex,
    breakdown,
    selectedCategoryId,
    categoryTransactions,
    prevMonth,
    nextMonth,
    toggleCategory,
  } = useMonthlyAnalytics();
  const { settings } = useSettings();

  const monthLabel = new Date(year, monthIndex, 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  return (
    <ScreenContainer scrollable contentClassName="gap-4">
      <Text className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
        Analytics
      </Text>

      <View className="flex-row items-center justify-between rounded-2xl border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
        <Pressable onPress={prevMonth} className="rounded-lg p-1.5 active:bg-zinc-100 dark:active:bg-zinc-800">
          <IconChevronLeft size={20} color="#71717A" />
        </Pressable>
        <Text className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{monthLabel}</Text>
        <Pressable onPress={nextMonth} className="rounded-lg p-1.5 active:bg-zinc-100 dark:active:bg-zinc-800">
          <IconChevronRight size={20} color="#71717A" />
        </Pressable>
      </View>

      <Card className="bg-zinc-900 dark:bg-zinc-800 border-0">
        <Text className="text-xs font-medium uppercase tracking-wider text-zinc-400">
          Monthly Total Spend
        </Text>
        <Text className="mt-1 text-3xl font-bold text-white">
          {settings.hideBalances
            ? '••••••'
            : formatMoney(
                breakdown.totalExpenseMinor,
                settings.currencySymbol,
                settings.currencyDecimals,
              )}
        </Text>
      </Card>

      {breakdown.categories.length === 0 ? (
        <View className="items-center py-8">
          <Text className="text-sm text-zinc-500 dark:text-zinc-400">
            No expenses recorded for this month.
          </Text>
        </View>
      ) : (
        <View className="gap-2.5">
          {breakdown.categories.map((cat) => (
            <CategoryProgressBar
              key={cat.categoryId}
              item={cat}
              currencySymbol={settings.currencySymbol}
              currencyDecimals={settings.currencyDecimals}
              selected={cat.categoryId === selectedCategoryId}
              onPress={() => toggleCategory(cat.categoryId)}
            />
          ))}
        </View>
      )}

      {selectedCategoryId && categoryTransactions.length > 0 ? (
        <View className="gap-2 pt-1">
          <Text className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Filtered Transactions
          </Text>
          {categoryTransactions.map((txn) => (
            <Pressable
              key={txn.id}
              onPress={() => router.push(`/transaction/${txn.id}`)}
              className="flex-row items-center justify-between rounded-2xl border border-zinc-200 bg-white px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <View className="flex-1 pr-2">
                <Text numberOfLines={1} className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {txn.note || txn.accountName}
                </Text>
                <Text className="text-xs text-zinc-500 dark:text-zinc-400">
                  {getDayLabel(toLocalDateKey(txn.transactedAt))} · {formatTime(txn.transactedAt)}
                  {txn.note ? ` · ${txn.accountName}` : ''}
                </Text>
              </View>
              <Text className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                -{formatMoney(txn.amountMinor, settings.currencySymbol, settings.currencyDecimals)}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScreenContainer>
  );
}
