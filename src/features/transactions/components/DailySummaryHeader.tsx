import { IconEye, IconEyeOff } from "@tabler/icons-react-native";
import React from "react";
import { StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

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
      className="mb-4 w-full overflow-hidden rounded-3xl"
      style={{ minHeight: 208 }}
    >
      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="balanceBase" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#047857" />
            <Stop offset="32%" stopColor="#10B981" />
            <Stop offset="50%" stopColor="#27db94" />
            <Stop offset="68%" stopColor="#10B981" />
            <Stop offset="100%" stopColor="#047857" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#balanceBase)" />
      </Svg>

      <VStack className="flex-1 justify-between p-5" style={{ minHeight: 208 }}>
        <HStack className="items-center justify-between">
          <Box className="rounded-full bg-emerald-700 px-3 py-1">
            <Text size="xs" bold className="tracking-wide text-white">
              Total Balance
            </Text>
          </Box>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              hideBalances ? "Show balances" : "Hide balances"
            }
            onPress={onToggleHide}
            className="h-9 w-9 items-center justify-center rounded-full bg-emerald-600"
          >
            <Icon
              as={hideBalances ? IconEyeOff : IconEye}
              size="md"
              className="text-white"
            />
          </Pressable>
        </HStack>

        <Box className="-translate-y-6">
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            className="text-4xl font-bold tracking-tight text-white"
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
            <Text size="xs" className="text-neutral-100">
              Spent Today
            </Text>
            <Text size="md" bold className="mt-0.5 text-white">
              {mask(summary.todayExpenseMinor)}
            </Text>
          </Box>
          <Box className="flex-1">
            <Text size="xs" className="text-neutral-100">
              This Month
            </Text>
            <Text size="md" bold className="mt-0.5 text-white">
              {mask(summary.monthExpenseMinor)}
            </Text>
          </Box>
        </HStack>
      </VStack>
    </Box>
  );
}
