import React from 'react';

import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { DualMoneyText } from '@/shared/components/DualMoneyText';
import { getIconComponent } from '@/shared/constants/iconMap';
import type { AppSettings } from '@/shared/hooks/useSettings';

import type { CategoryBreakdownItem } from '../api/analyticsRepo';

interface CategoryProgressBarProps {
  item: CategoryBreakdownItem;
  settings: AppSettings;
  selected: boolean;
  onPress: () => void;
}

export function CategoryProgressBar({
  item,
  settings,
  selected,
  onPress,
}: CategoryProgressBarProps) {
  const CategoryIcon = getIconComponent(item.categoryIcon);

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
              <Icon
                as={CategoryIcon}
                size="sm"
                className={selected ? 'text-primary-foreground' : 'text-foreground'}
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
            <DualMoneyText
              amountMinor={item.totalMinor}
              currencySymbol={settings.currencySymbol}
              currencyDecimals={settings.currencyDecimals}
              settings={settings}
              align="right"
              primarySize="sm"
            />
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
