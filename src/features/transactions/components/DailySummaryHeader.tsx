import { IconEye, IconEyeOff } from '@tabler/icons-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/shared/components/Card';
import { formatMoney } from '@/shared/utils/money';

import type { HomeSummary } from '../types/transaction.types';

interface DailySummaryHeaderProps {
  summary: HomeSummary;
  currencySymbol: string;
  currencyDecimals: number;
  hideBalances: boolean;
  onToggleHide: () => void;
}

export function DailySummaryHeader({
  summary,
  currencySymbol,
  currencyDecimals,
  hideBalances,
  onToggleHide,
}: DailySummaryHeaderProps) {
  const mask = (minor: number) =>
    hideBalances ? '••••' : formatMoney(minor, currencySymbol, currencyDecimals);

  return (
    <Card className="mb-3 gap-3 bg-emerald-600 dark:bg-emerald-700 border-0">
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-xs font-medium uppercase tracking-wider text-emerald-100">
            Total Balance
          </Text>
          <Text className="mt-0.5 text-3xl font-bold text-white">
            {mask(summary.netTotalMinor)}
          </Text>
        </View>
        <Pressable
          onPress={onToggleHide}
          className="rounded-full bg-emerald-500/40 p-2.5 active:bg-emerald-500/60"
        >
          {hideBalances ? (
            <IconEyeOff size={20} color="#FFFFFF" />
          ) : (
            <IconEye size={20} color="#FFFFFF" />
          )}
        </Pressable>
      </View>

      <View className="flex-row gap-3 border-t border-emerald-500/40 pt-3">
        <View className="flex-1">
          <Text className="text-xs text-emerald-100">Spent Today</Text>
          <Text className="mt-0.5 text-base font-semibold text-white">
            {mask(summary.todayExpenseMinor)}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-xs text-emerald-100">This Month</Text>
          <Text className="mt-0.5 text-base font-semibold text-white">
            {mask(summary.monthExpenseMinor)}
          </Text>
        </View>
      </View>
    </Card>
  );
}
