import { IconEye, IconEyeOff } from "@tabler/icons-react-native";
import React from "react";

import { Box } from "@/components/ui/box";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { formatMoney } from "@/shared/utils/money";

import type { HomeSummary } from "../types/transaction.types";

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
    hideBalances
      ? "••••"
      : formatMoney(minor, currencySymbol, currencyDecimals);

  return (
    <Box
      className="mb-4 w-full overflow-hidden rounded-3xl bg-primary p-5"
      style={{ minHeight: 208 }}
    >
      <VStack className="flex-1 justify-between">
        <HStack className="items-center justify-between">
          <Text
            size="xs"
            bold
            className="tracking-wide text-primary-foreground"
          >
            Total Balance
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              hideBalances ? "Show balances" : "Hide balances"
            }
            onPress={onToggleHide}
            className="h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/15 data-[active=true]:bg-primary-foreground/25"
          >
            <Icon
              as={hideBalances ? IconEyeOff : IconEye}
              size="md"
              className="text-primary-foreground"
            />
          </Pressable>
        </HStack>

        <Box className="-translate-y-8">
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            className="text-4xl font-bold tabular-nums tracking-tight text-primary-foreground"
          >
            {hideBalances
              ? "••••••"
              : formatMoney(
                  summary.netTotalMinor,
                  currencySymbol,
                  currencyDecimals,
                )}
          </Text>
        </Box>

        <HStack space="sm">
          <Box className="flex-1">
            <Text size="xs" className="text-background opacity-75">
              Spent Today
            </Text>
            <Text
              size="md"
              bold
              className="mt-0.5 tabular-nums text-primary-foreground"
            >
              {mask(summary.todayExpenseMinor)}
            </Text>
          </Box>
          <Box className="flex-1">
            <Text size="xs" className="text-background opacity-75">
              This Month
            </Text>
            <Text
              size="md"
              bold
              className="mt-0.5 tabular-nums text-primary-foreground"
            >
              {mask(summary.monthExpenseMinor)}
            </Text>
          </Box>
        </HStack>
      </VStack>
    </Box>
  );
}
