import { IconEye, IconEyeOff } from "@tabler/icons-react-native";

import { Box } from "@/components/ui/box";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { DualMoneyText } from "@/shared/components/DualMoneyText";
import type { AppSettings } from "@/shared/hooks/useSettings";

import type { HomeSummary } from "../types/transaction.types";

interface DailySummaryHeaderProps {
  summary: HomeSummary;
  settings: AppSettings;
  hideBalances: boolean;
  onToggleHide: () => void;
}

export function DailySummaryHeader({
  summary,
  settings,
  hideBalances,
  onToggleHide,
}: DailySummaryHeaderProps) {
  return (
    <Box className="relative mb-4 w-full pt-5">
      {/* Back card (topmost peek) */}
      <Box
        pointerEvents="none"
        className="absolute left-6 right-6 top-0 h-16 rounded-3xl bg-neutral-500 dark:bg-neutral-500"
      />

      {/* Middle card */}
      <Box
        pointerEvents="none"
        className="absolute left-3 right-3 top-2.5 h-16 rounded-3xl bg-neutral-700 dark:bg-neutral-400"
      />

      {/* Foreground main card */}
      <Box
        className="w-full overflow-hidden rounded-3xl bg-primary dark:bg-neutral-300  p-5 shadow-sm"
        style={{ minHeight: 230 }}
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
              className="h-9 w-9 items-center justify-center rounded-full border border-border bg-card data-[active=true]:opacity-80"
            >
              <Icon
                as={hideBalances ? IconEyeOff : IconEye}
                size="md"
                className="text-foreground"
              />
            </Pressable>
          </HStack>

          <Box className="-translate-y-7">
            <DualMoneyText
              amountMinor={summary.netTotalMinor}
              currencySymbol={settings.currencySymbol}
              currencyDecimals={settings.currencyDecimals}
              settings={settings}
              hideBalances={hideBalances}
              align="left"
              primarySize="3xl"
              primaryClassName="tracking-tight text-primary-foreground"
              secondaryClassName="text-primary-foreground opacity-75"
            />
          </Box>

          <HStack space="sm">
            <Box className="flex-1">
              <Text size="xs" className="text-primary-foreground opacity-75">
                Spent Today
              </Text>
              <Box className="mt-0.5">
                <DualMoneyText
                  amountMinor={summary.todayExpenseMinor}
                  currencySymbol={settings.currencySymbol}
                  currencyDecimals={settings.currencyDecimals}
                  settings={settings}
                  hideBalances={hideBalances}
                  align="left"
                  primarySize="md"
                  primaryClassName="text-primary-foreground"
                  secondaryClassName="text-primary-foreground opacity-75"
                />
              </Box>
            </Box>
            <Box className="flex-1">
              <Text size="xs" className="text-primary-foreground opacity-75">
                This Month
              </Text>
              <Box className="mt-0.5">
                <DualMoneyText
                  amountMinor={summary.monthExpenseMinor}
                  currencySymbol={settings.currencySymbol}
                  currencyDecimals={settings.currencyDecimals}
                  settings={settings}
                  hideBalances={hideBalances}
                  align="left"
                  primarySize="md"
                  primaryClassName="text-primary-foreground"
                  secondaryClassName="text-primary-foreground opacity-75"
                />
              </Box>
            </Box>
          </HStack>
        </VStack>
      </Box>
    </Box>
  );
}
