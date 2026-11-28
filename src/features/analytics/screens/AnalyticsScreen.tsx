import {
  IconAlertTriangle,
  IconChevronLeft,
  IconChevronRight,
  IconTrendingDown,
  IconTrendingUp,
} from '@tabler/icons-react-native';
import { router } from 'expo-router';
import React from 'react';

import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { DualMoneyText } from '@/shared/components/DualMoneyText';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { useSettings } from '@/shared/hooks/useSettings';
import { formatTime, getDayLabel, toLocalDateKey } from '@/shared/utils/date';
import { percentChange } from '@/shared/utils/money';

import { CategoryProgressBar } from '../components/CategoryProgressBar';
import { useMonthlyAnalytics } from '../hooks/useMonthlyAnalytics';

export function AnalyticsScreen() {
  const {
    year,
    monthIndex,
    breakdown,
    previousTotalMinor,
    previousByCategory,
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
  const prevMonthShort = new Date(year, monthIndex - 1, 1).toLocaleDateString('en-US', {
    month: 'short',
  });
  const totalMomDelta = percentChange(breakdown.totalExpenseMinor, previousTotalMinor);
  const overBudgetCategories = breakdown.categories.filter((c) => c.isOverBudget);

  return (
    <ScreenContainer scrollable contentClassName="gap-4">
      <Heading size="2xl" bold className="text-foreground">
        Analytics
      </Heading>

      <Card size="sm" className="rounded-2xl px-2 py-1.5">
        <HStack className="items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            onPress={prevMonth}
            accessibilityLabel="Previous month"
          >
            <ButtonIcon as={IconChevronLeft} className="text-muted-foreground" />
          </Button>
          <Text size="md" bold className="text-foreground">
            {monthLabel}
          </Text>
          <Button
            variant="ghost"
            size="icon"
            onPress={nextMonth}
            accessibilityLabel="Next month"
          >
            <ButtonIcon as={IconChevronRight} className="text-muted-foreground" />
          </Button>
        </HStack>
      </Card>

      <Card className="rounded-2xl">
        <VStack space="xs">
          <Text
            size="xs"
            className="font-medium uppercase tracking-wider text-muted-foreground"
          >
            Monthly Total Spend
          </Text>
          <DualMoneyText
            amountMinor={breakdown.totalExpenseMinor}
            currencySymbol={settings.currencySymbol}
            currencyDecimals={settings.currencyDecimals}
            settings={settings}
            hideBalances={settings.hideBalances}
            align="left"
            primarySize="3xl"
          />
          {totalMomDelta !== null ? (
            <HStack space="xs" className="items-center">
              {totalMomDelta !== 0 ? (
                <Icon
                  as={totalMomDelta > 0 ? IconTrendingUp : IconTrendingDown}
                  size="xs"
                  className={totalMomDelta > 0 ? 'text-destructive' : 'text-success'}
                />
              ) : null}
              <Text
                size="xs"
                className={`tabular-nums ${
                  totalMomDelta > 0
                    ? 'text-destructive'
                    : totalMomDelta < 0
                      ? 'text-success'
                      : 'text-muted-foreground'
                }`}
              >
                {Math.abs(totalMomDelta)}% vs {prevMonthShort}
              </Text>
            </HStack>
          ) : null}
        </VStack>
      </Card>

      {overBudgetCategories.length > 0 ? (
        <Card size="sm" className="rounded-2xl border-destructive/40 bg-destructive/10 px-4 py-3">
          <HStack space="sm" className="items-center justify-between">
            <HStack space="sm" className="flex-1 items-center pr-2">
              <Icon as={IconAlertTriangle} size="sm" className="text-destructive" />
              <VStack className="flex-1">
                <Text size="sm" bold className="text-foreground">
                  {overBudgetCategories.length}{' '}
                  {overBudgetCategories.length === 1 ? 'category' : 'categories'} over budget
                </Text>
                <Text size="xs" className="text-muted-foreground">
                  {overBudgetCategories.map((c) => c.categoryName).join(', ')}
                </Text>
              </VStack>
            </HStack>
            <Button
              variant="outline"
              size="sm"
              onPress={() => router.push('/settings/categories')}
              className="rounded-lg"
            >
              <ButtonText>Adjust</ButtonText>
            </Button>
          </HStack>
        </Card>
      ) : null}

      {breakdown.categories.length === 0 ? (
        <Card size="sm" className="items-center rounded-2xl py-8">
          <Text size="sm" className="text-muted-foreground">
            No expenses recorded for this month.
          </Text>
        </Card>
      ) : (
        <VStack space="sm">
          {breakdown.categories.map((cat) => (
            <CategoryProgressBar
              key={cat.categoryId}
              item={cat}
              previousMinor={previousByCategory.get(cat.categoryId)}
              settings={settings}
              selected={cat.categoryId === selectedCategoryId}
              onPress={() => toggleCategory(cat.categoryId)}
            />
          ))}
        </VStack>
      )}

      {selectedCategoryId && categoryTransactions.length > 0 ? (
        <VStack space="sm" className="pt-1">
          <Text
            size="xs"
            bold
            className="uppercase tracking-wider text-muted-foreground"
          >
            Filtered Transactions
          </Text>
          {categoryTransactions.map((txn) => (
            <Pressable
              key={txn.id}
              onPress={() => router.push(`/transaction/${txn.id}`)}
              className="rounded-2xl border border-border bg-card px-3.5 py-3 data-[active=true]:bg-muted"
            >
              <HStack space="md" className="items-center justify-between">
                <VStack className="flex-1 pr-2">
                  <Text
                    size="sm"
                    isTruncated
                    numberOfLines={1}
                    className="font-medium text-foreground"
                  >
                    {txn.note || txn.accountName}
                  </Text>
                  <Text size="xs" className="text-muted-foreground">
                    {getDayLabel(toLocalDateKey(txn.transactedAt))} · {formatTime(txn.transactedAt)}
                    {txn.note ? ` · ${txn.accountName}` : ''}
                  </Text>
                </VStack>
                <DualMoneyText
                  amountMinor={txn.amountMinor}
                  currencySymbol={txn.accountCurrencyCode}
                  currencyDecimals={txn.accountCurrencyDecimals}
                  settings={settings}
                  type="expense"
                  align="right"
                  primarySize="sm"
                />
              </HStack>
            </Pressable>
          ))}
        </VStack>
      ) : null}
    </ScreenContainer>
  );
}
