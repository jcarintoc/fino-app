import { IconTrendingDown, IconTrendingUp } from '@tabler/icons-react-native';
import React from 'react';
import Svg, { Circle, G } from 'react-native-svg';

import { Box } from '@/components/ui/box';
import { Card } from '@/components/ui/card';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { DualMoneyText } from '@/shared/components/DualMoneyText';
import { EntityIcon } from '@/shared/components/EntityIcon';
import type { AppSettings } from '@/shared/hooks/useSettings';

import type { CategoryBreakdownItem } from '../api/analyticsRepo';

const SLICE_PALETTE = [
  '#F59E0B',
  '#10B981',
  '#3B82F6',
  '#EF4444',
  '#EC4899',
  '#06B6D4',
  '#8B5CF6',
  '#6366F1',
  '#14B8A6',
  '#F97316',
];

export function getCategorySliceColor(
  item: CategoryBreakdownItem,
  index: number,
  all: CategoryBreakdownItem[],
): string {
  const color = item.categoryColor?.trim();
  const isDuplicate =
    Boolean(color) &&
    all.findIndex((c) => c.categoryColor?.trim() === color) !== index;
  if (color && !isDuplicate) {
    return color;
  }
  return SLICE_PALETTE[index % SLICE_PALETTE.length];
}

interface CategoryDonutChartProps {
  totalExpenseMinor: number;
  categories: CategoryBreakdownItem[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string) => void;
  totalMomDelta: number | null;
  prevMonthShort: string;
  settings: AppSettings;
}

export function CategoryDonutChart({
  totalExpenseMinor,
  categories,
  selectedCategoryId,
  onSelectCategory,
  totalMomDelta,
  prevMonthShort,
  settings,
}: CategoryDonutChartProps) {
  const size = 208;
  const strokeWidth = 22;
  const center = size / 2;
  const radius = (size - strokeWidth - 8) / 2;
  const circumference = 2 * Math.PI * radius;

  const activeCategories = categories.filter((c) => c.totalMinor > 0);
  const selectedCategory =
    categories.find((c) => c.categoryId === selectedCategoryId) ?? null;

  const gapPx = activeCategories.length > 1 ? 4 : 0;
  let accumulatedFraction = 0;

  return (
    <Card className="items-center gap-4 rounded-2xl p-5">
      <Box style={{ width: size, height: size }} className="items-center justify-center">
        <Svg width={size} height={size}>
          <G rotation={-90} origin={`${center}, ${center}`}>
            <Circle
              cx={center}
              cy={center}
              r={radius}
              stroke="#737373"
              strokeOpacity={0.16}
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {totalExpenseMinor > 0
              ? activeCategories.map((cat, idx) => {
                  const sliceColor = getCategorySliceColor(cat, idx, categories);
                  const fraction = cat.totalMinor / totalExpenseMinor;
                  const rawLength = fraction * circumference;
                  const arcLength = Math.max(0, rawLength - gapPx);
                  const strokeDashoffset = -accumulatedFraction * circumference;
                  accumulatedFraction += fraction;

                  const isSelected = selectedCategoryId === cat.categoryId;
                  const isDimmed =
                    selectedCategoryId !== null && !isSelected;

                  return (
                    <Circle
                      key={cat.categoryId}
                      cx={center}
                      cy={center}
                      r={radius}
                      stroke={sliceColor}
                      strokeOpacity={isDimmed ? 0.28 : 1}
                      strokeWidth={isSelected ? strokeWidth + 4 : strokeWidth}
                      strokeDasharray={`${arcLength} ${circumference}`}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="butt"
                      fill="transparent"
                      onPress={() => onSelectCategory(cat.categoryId)}
                    />
                  );
                })
              : null}
          </G>
        </Svg>

        <Pressable
          onPress={() => {
            if (selectedCategory) {
              onSelectCategory(selectedCategory.categoryId);
            }
          }}
          style={{ width: size - strokeWidth * 2 - 24 }}
          className="absolute items-center justify-center"
        >
          {selectedCategory ? (
            <VStack className="items-center gap-0.5">
              <EntityIcon
                icon={selectedCategory.categoryIcon}
                fallbackEmoji="🏷️"
                iconSize="sm"
                emojiSize="lg"
              />
              <Text
                size="xs"
                bold
                numberOfLines={1}
                className="max-w-[120px] text-center text-foreground"
              >
                {selectedCategory.categoryName}
              </Text>
              <DualMoneyText
                amountMinor={selectedCategory.totalMinor}
                currencySymbol={settings.currencySymbol}
                currencyDecimals={settings.currencyDecimals}
                settings={settings}
                hideBalances={settings.hideBalances}
                align="center"
                primarySize="lg"
              />
              <Text size="2xs" className="tabular-nums text-muted-foreground">
                {selectedCategory.percentage}% of total
              </Text>
            </VStack>
          ) : (
            <VStack className="items-center gap-0.5">
              <Text
                size="2xs"
                className="font-medium uppercase tracking-wider text-muted-foreground"
              >
                Total Spend
              </Text>
              <DualMoneyText
                amountMinor={totalExpenseMinor}
                currencySymbol={settings.currencySymbol}
                currencyDecimals={settings.currencyDecimals}
                settings={settings}
                hideBalances={settings.hideBalances}
                align="center"
                primarySize="xl"
              />
              {totalMomDelta !== null ? (
                <HStack space="xs" className="items-center">
                  {totalMomDelta !== 0 ? (
                    <Icon
                      as={totalMomDelta > 0 ? IconTrendingUp : IconTrendingDown}
                      size="2xs"
                      className={totalMomDelta > 0 ? 'text-destructive' : 'text-success'}
                    />
                  ) : null}
                  <Text
                    size="2xs"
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
          )}
        </Pressable>
      </Box>

      {activeCategories.length > 0 ? (
        <HStack className="flex-wrap justify-center gap-1.5">
          {activeCategories.map((cat, idx) => {
            const sliceColor = getCategorySliceColor(cat, idx, categories);
            const isSelected = selectedCategoryId === cat.categoryId;
            return (
              <Pressable
                key={cat.categoryId}
                onPress={() => onSelectCategory(cat.categoryId)}
                className={`flex-row items-center gap-1.5 rounded-full border px-2.5 py-1 ${
                  isSelected
                    ? 'border-primary bg-accent'
                    : 'border-border bg-background'
                }`}
              >
                <Box
                  style={{ backgroundColor: sliceColor }}
                  className="h-2 w-2 rounded-full"
                />
                <Text size="2xs" className="font-medium text-foreground" numberOfLines={1}>
                  {cat.categoryName}
                </Text>
                <Text size="2xs" className="tabular-nums text-muted-foreground">
                  {cat.percentage}%
                </Text>
              </Pressable>
            );
          })}
        </HStack>
      ) : null}
    </Card>
  );
}
