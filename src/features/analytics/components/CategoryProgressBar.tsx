import { IconTrendingDown, IconTrendingUp } from '@tabler/icons-react-native';
import React from 'react';

import { Badge, BadgeText } from '@/components/ui/badge';
import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { DualMoneyText } from '@/shared/components/DualMoneyText';
import { EntityIcon } from '@/shared/components/EntityIcon';
import type { AppSettings } from '@/shared/hooks/useSettings';
import { formatMoney, percentChange } from '@/shared/utils/money';

import type { CategoryBreakdownItem } from '../api/analyticsRepo';

interface CategoryProgressBarProps {
  item: CategoryBreakdownItem;
  sliceColor: string;
  previousMinor?: number;
  settings: AppSettings;
  selected: boolean;
  onPress: () => void;
}

export function CategoryProgressBar({
  item,
  sliceColor,
  previousMinor,
  settings,
  selected,
  onPress,
}: CategoryProgressBarProps) {
  const momDelta =
    previousMinor !== undefined ? percentChange(item.totalMinor, previousMinor) : null;
  const budgetProgressValue =
    item.budgetMinor !== null && item.budgetPercentage
      ? Math.min(Math.max(item.budgetPercentage, 3), 100)
      : 0;

  return (
    <Pressable
      onPress={onPress}
      className={`rounded-2xl border p-3.5 data-[active=true]:opacity-85 ${
        selected
          ? 'border-primary bg-accent'
          : 'border-border bg-card'
      }`}
    >
      <VStack space="sm">
        <HStack className="items-center justify-between">
          <HStack space="sm" className="flex-1 items-center pr-2">
            <Box
              className={`h-8 w-8 items-center justify-center rounded-full ${
                selected ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <EntityIcon
                icon={item.categoryIcon}
                fallbackEmoji="🏷️"
                iconSize="sm"
                emojiSize="md"
                className={selected ? 'text-primary-foreground' : 'text-foreground'}
              />
            </Box>
            <VStack className="flex-1">
              <HStack space="xs" className="items-center">
                <Box
                  style={{ backgroundColor: sliceColor }}
                  className="h-2.5 w-2.5 rounded-full"
                />
                <Text
                  size="sm"
                  bold
                  isTruncated
                  numberOfLines={1}
                  className="shrink text-foreground"
                >
                  {item.categoryName}
                </Text>
                {momDelta !== null ? (
                  <HStack className="items-center gap-0.5">
                    {momDelta !== 0 ? (
                      <Icon
                        as={momDelta > 0 ? IconTrendingUp : IconTrendingDown}
                        size="2xs"
                        className={momDelta > 0 ? 'text-destructive' : 'text-success'}
                      />
                    ) : null}
                    <Text
                      size="2xs"
                      className={`tabular-nums ${
                        momDelta > 0
                          ? 'text-destructive'
                          : momDelta < 0
                            ? 'text-success'
                            : 'text-muted-foreground'
                      }`}
                    >
                      {Math.abs(momDelta)}%
                    </Text>
                  </HStack>
                ) : null}
              </HStack>
              {item.isOverBudget && item.budgetMinor !== null ? (
                <Badge variant="destructive" className="mt-1 self-start rounded-full">
                  <BadgeText>
                    Over by{' '}
                    {formatMoney(
                      item.totalMinor - item.budgetMinor,
                      settings.currencySymbol,
                      settings.currencyDecimals,
                    )}
                  </BadgeText>
                </Badge>
              ) : null}
            </VStack>
          </HStack>

          <VStack className="items-end">
            <DualMoneyText
              amountMinor={item.totalMinor}
              currencySymbol={settings.currencySymbol}
              currencyDecimals={settings.currencyDecimals}
              settings={settings}
              align="right"
              primarySize="sm"
            />
            {item.budgetMinor !== null ? (
              <Text size="xs" className="tabular-nums text-muted-foreground">
                of{' '}
                {formatMoney(
                  item.budgetMinor,
                  settings.currencySymbol,
                  settings.currencyDecimals,
                )}{' '}
                ({item.budgetPercentage ?? 0}%)
              </Text>
            ) : (
              <Text size="xs" className="tabular-nums text-muted-foreground">
                {item.percentage}%
              </Text>
            )}
          </VStack>
        </HStack>

        {item.budgetMinor !== null ? (
          <Progress value={budgetProgressValue} className="bg-muted">
            <ProgressFilledTrack
              className={item.isOverBudget ? 'bg-destructive' : 'bg-primary'}
            />
          </Progress>
        ) : null}
      </VStack>
    </Pressable>
  );
}
