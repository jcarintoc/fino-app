import { IconEye, IconEyeOff } from '@tabler/icons-react-native';
import React from 'react';

import { Box } from '@/components/ui/box';
import { Card } from '@/components/ui/card';
import { Divider } from '@/components/ui/divider';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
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
    <Card className="mb-3 rounded-2xl border-0 bg-primary">
      <VStack space="md">
        <HStack className="items-center justify-between">
          <Box>
            <Text
              size="xs"
              className="font-medium uppercase tracking-wider text-primary-foreground/80"
            >
              Total Balance
            </Text>
            <Heading size="3xl" bold className="mt-0.5 text-primary-foreground">
              {mask(summary.netTotalMinor)}
            </Heading>
          </Box>
          <Pressable
            onPress={onToggleHide}
            className="rounded-full bg-primary-foreground/20 p-2.5 data-[active=true]:bg-primary-foreground/30"
          >
            <Icon
              as={hideBalances ? IconEyeOff : IconEye}
              size="lg"
              className="text-primary-foreground"
            />
          </Pressable>
        </HStack>

        <Divider className="bg-primary-foreground/25" />

        <HStack space="md">
          <Box className="flex-1">
            <Text size="xs" className="text-primary-foreground/80">
              Spent Today
            </Text>
            <Text size="md" bold className="mt-0.5 text-primary-foreground">
              {mask(summary.todayExpenseMinor)}
            </Text>
          </Box>
          <Box className="flex-1">
            <Text size="xs" className="text-primary-foreground/80">
              This Month
            </Text>
            <Text size="md" bold className="mt-0.5 text-primary-foreground">
              {mask(summary.monthExpenseMinor)}
            </Text>
          </Box>
        </HStack>
      </VStack>
    </Card>
  );
}
