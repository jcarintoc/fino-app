import React from 'react';

import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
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
  const CategoryIcon = getIconComponent(item.categoryIcon);

  return (
    <Pressable
      onPress={onPress}
      className={`rounded-2xl border p-3.5 data-[active=true]:opacity-85 ${
        selected
          ? 'border-primary bg-primary/10'
          : 'border-border bg-card'
      }`}
    >
      <VStack space="sm">
        <HStack className="items-center justify-between">
          <HStack space="sm" className="flex-1 items-center pr-2">
            <Box
              className={`h-8 w-8 items-center justify-center rounded-full ${
                selected ? 'bg-primary/15' : 'bg-muted'
              }`}
            >
              <Icon
                as={CategoryIcon}
                size="sm"
                className={selected ? 'text-primary' : 'text-foreground'}
              />
            </Box>
            <Text
              size="sm"
              bold
              isTruncated
              numberOfLines={1}
              className="text-foreground"
            >
              {item.categoryName}
            </Text>
          </HStack>

          <VStack className="items-end">
            <Text size="sm" bold className="tabular-nums text-foreground">
              {formatMoney(item.totalMinor, currencySymbol, currencyDecimals)}
            </Text>
            <Text size="xs" className="tabular-nums text-muted-foreground">
              {item.percentage}%
            </Text>
          </VStack>
        </HStack>

        <Progress value={Math.max(item.percentage, 3)} className="bg-muted">
          <ProgressFilledTrack className="bg-primary" />
        </Progress>
      </VStack>
    </Pressable>
  );
}
