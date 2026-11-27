import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { getIconComponent } from '@/shared/constants/iconMap';
import { formatMoney } from '@/shared/utils/money';

import type { CategoryBreakdownItem } from '../api/analyticsRepo';

interface CategoryProgressBarProps {
  item: CategoryBreakdownItem;
  currencySymbol: string;
  currencyDecimals: number;
  selected: boolean;
  onPress: () => void;
}

export function CategoryProgressBar({
  item,
  currencySymbol,
  currencyDecimals,
  selected,
  onPress,
}: CategoryProgressBarProps) {
  const Icon = getIconComponent(item.categoryIcon);

  return (
    <Pressable
      onPress={onPress}
      className={`gap-2 rounded-2xl border p-3.5 ${
        selected
          ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
          : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
      }`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2.5">
          <View
            className="h-8 w-8 items-center justify-center rounded-full"
            style={{ backgroundColor: `${item.categoryColor}20` }}
          >
            <Icon size={16} color={item.categoryColor} />
          </View>
          <Text className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {item.categoryName}
          </Text>
        </View>

        <View className="items-end">
          <Text className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {formatMoney(item.totalMinor, currencySymbol, currencyDecimals)}
          </Text>
          <Text className="text-xs text-zinc-500 dark:text-zinc-400">
            {item.percentage}%
          </Text>
        </View>
      </View>

      <View className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
        <View
          className="h-full rounded-full"
          style={{
            width: `${Math.max(item.percentage, 3)}%`,
            backgroundColor: item.categoryColor,
          }}
        />
      </View>
    </Pressable>
  );
}
