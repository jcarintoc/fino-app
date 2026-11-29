import {
  IconAlertTriangle,
  IconChevronRight,
  IconFileSpreadsheet,
  IconReceipt,
  IconRepeat,
  IconSearch,
  IconX,
} from "@tabler/icons-react-native";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { SectionList } from "react-native";

import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useBudgetAlerts } from "@/features/analytics/hooks/useBudgetAlerts";
import { csvService } from "@/features/backup/csvService";
import { EntityIcon } from "@/shared/components/EntityIcon";
import { ScreenContainer } from "@/shared/components/ScreenContainer";
import { dbEvents } from "@/shared/events/dbEvents";
import { useSettings } from "@/shared/hooks/useSettings";
import { formatMoney } from "@/shared/utils/money";

import {
  daysUntilRenewal,
  formatRenewalCountdown,
  recurringRepo,
  type RecurringRule,
} from "../api/recurringRepo";

import { DailySummaryHeader } from "../components/DailySummaryHeader";
import { TransactionCommandModal } from "../components/TransactionCommandModal";
import { TransactionRow } from "../components/TransactionRow";
import { useTransactions } from "../hooks/useTransactions";
import type { TransactionFilters } from "../types/transaction.types";

const DEFAULT_FILTERS: TransactionFilters = {
  query: "",
  type: "all",
  accountId: null,
  categoryId: null,
  datePreset: "all",
};

export function TransactionsFeedScreen() {
  const [commandOpen, setCommandOpen] = useState(false);
  const [filters, setFilters] = useState<TransactionFilters>(DEFAULT_FILTERS);

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.type !== "all" ||
    filters.accountId !== null ||
    filters.categoryId !== null ||
    filters.datePreset !== "all";

  const { groups, summary, filteredItems } = useTransactions(
    commandOpen || hasActiveFilters ? filters : undefined,
  );
  const { settings, updateSetting } = useSettings();
  const overBudgetCategories = useBudgetAlerts();
  const [activeSubscriptions, setActiveSubscriptions] = useState<
    RecurringRule[]
  >([]);

  const loadSubscriptions = useCallback(async () => {
    const list = await recurringRepo.list();
    setActiveSubscriptions(list.filter((r) => r.isActive));
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadSubscriptions);
    return dbEvents.subscribe("recurring", loadSubscriptions);
  }, [loadSubscriptions]);

  const dueSoonSubscriptions = activeSubscriptions.filter(
    (r) => daysUntilRenewal(r.nextRunAt) <= 7,
  );

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const sections = groups.map((g) => ({
    title: g.label,
    expenseTotalMinor: g.expenseTotalMinor,
    data: g.items,
  }));

  return (
    <ScreenContainer>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 104, gap: 26 }}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <VStack space="md" className="w-full">
            <HStack className="items-center justify-between px-0.5 pt-1">
              <Heading size="2xl" bold className="text-foreground">
                Fino
              </Heading>
              <HStack space="xs" className="items-center">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Search and filter"
                  onPress={() => setCommandOpen(true)}
                  className={`h-8 w-8 items-center justify-center rounded-full border ${
                    hasActiveFilters
                      ? "border-primary bg-primary/10"
                      : "border-border bg-card"
                  }`}
                >
                  <Icon
                    as={IconSearch}
                    size="sm"
                    className={
                      hasActiveFilters
                        ? "text-primary"
                        : "text-muted-foreground"
                    }
                  />
                </Pressable>
                <Box className="rounded-full border border-border bg-card px-3 py-1">
                  <Text size="xs" className="font-medium text-muted-foreground">
                    {todayLabel}
                  </Text>
                </Box>
              </HStack>
            </HStack>

            <DailySummaryHeader
              summary={summary}
              settings={settings}
              hideBalances={settings.hideBalances}
              onToggleHide={() =>
                updateSetting(
                  "hide_balances",
                  settings.hideBalances ? "0" : "1",
                )
              }
            />

            {!hasActiveFilters ? (
              dueSoonSubscriptions.length > 0 ? (
                <Box className="gap-3 rounded-2xl border border-border bg-card p-4">
                  <Pressable
                    onPress={() => router.push("/settings/recurring")}
                    accessibilityRole="button"
                    accessibilityLabel="Open subscriptions"
                    className="flex-row items-center justify-between data-[active=true]:opacity-80"
                  >
                    <HStack space="sm" className="items-center">
                      <Text
                        size="xs"
                        bold
                        className="uppercase tracking-wider text-muted-foreground"
                      >
                        Due in 7 days
                      </Text>
                      <Box className="h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1">
                        <Text
                          size="2xs"
                          bold
                          className="text-center text-primary-foreground"
                          style={{ includeFontPadding: false, lineHeight: 12 }}
                        >
                          {dueSoonSubscriptions.length}
                        </Text>
                      </Box>
                    </HStack>
                    <HStack space="xs" className="items-center">
                      <Text
                        size="xs"
                        className="font-medium text-muted-foreground"
                      >
                        All
                      </Text>
                      <Icon
                        as={IconChevronRight}
                        size="xs"
                        className="text-muted-foreground"
                      />
                    </HStack>
                  </Pressable>

                  <VStack space="xs">
                    {dueSoonSubscriptions.map((sub) => (
                      <Pressable
                        key={sub.id}
                        onPress={() =>
                          router.push(`/settings/recurring/${sub.id}`)
                        }
                        className="flex-row items-center justify-between rounded-xl bg-muted px-3 py-2.5 data-[active=true]:opacity-80"
                      >
                        <HStack space="sm" className="flex-1 items-center pr-2">
                          <EntityIcon
                            icon={sub.categoryIcon ?? "🔁"}
                            fallbackEmoji="🔁"
                            iconSize="sm"
                            emojiSize="md"
                          />
                          <Text
                            size="sm"
                            bold
                            className="flex-1 text-foreground"
                            numberOfLines={1}
                          >
                            {sub.note || sub.categoryName || sub.accountName}
                          </Text>
                        </HStack>
                        <Text
                          size="xs"
                          className="font-medium text-muted-foreground"
                        >
                          {formatRenewalCountdown(sub.nextRunAt)}
                        </Text>
                      </Pressable>
                    ))}
                  </VStack>
                </Box>
              ) : (
                <Pressable
                  onPress={() => router.push("/settings/recurring")}
                  accessibilityRole="button"
                  accessibilityLabel="Open subscriptions"
                  className="flex-row items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 data-[active=true]:opacity-80"
                >
                  <HStack space="sm" className="flex-1 items-center pr-2">
                    <Box className="h-8 w-8 items-center justify-center rounded-full bg-muted">
                      <Icon
                        as={IconRepeat}
                        size="xs"
                        className="text-foreground"
                      />
                    </Box>
                    <Text size="sm" className="font-medium text-foreground">
                      Subscriptions
                    </Text>
                  </HStack>
                  <HStack space="xs" className="items-center">
                    <Text size="xs" className="text-muted-foreground">
                      All
                    </Text>
                    <Icon
                      as={IconChevronRight}
                      size="xs"
                      className="text-muted-foreground"
                    />
                  </HStack>
                </Pressable>
              )
            ) : null}

            {!hasActiveFilters && overBudgetCategories.length > 0 ? (
              <Pressable
                onPress={() => router.push("/(tabs)/analytics")}
                accessibilityRole="button"
                accessibilityLabel="View over-budget categories in Analytics"
                className="flex-row items-center justify-between rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 data-[active=true]:opacity-85"
              >
                <HStack space="sm" className="flex-1 items-center pr-2">
                  <Icon
                    as={IconAlertTriangle}
                    size="sm"
                    className="text-destructive"
                  />
                  <Text
                    size="xs"
                    className="flex-1 font-medium text-foreground"
                    numberOfLines={1}
                  >
                    {overBudgetCategories.length}{" "}
                    {overBudgetCategories.length === 1
                      ? "category"
                      : "categories"}{" "}
                    over budget
                  </Text>
                </HStack>
                <Text size="xs" bold className="text-destructive">
                  Analytics
                </Text>
              </Pressable>
            ) : null}

            {hasActiveFilters ? (
              <HStack
                space="xs"
                className="items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2"
              >
                <Pressable
                  onPress={() => setCommandOpen(true)}
                  className="flex-1"
                >
                  <Text size="xs" className="font-medium text-foreground">
                    Filtered · {filteredItems.length}{" "}
                    {filteredItems.length === 1 ? "entry" : "entries"}
                  </Text>
                </Pressable>
                {filteredItems.length > 0 ? (
                  <Pressable
                    onPress={() => void csvService.exportRows(filteredItems)}
                    accessibilityLabel="Export filtered entries to CSV"
                    className="flex-row items-center gap-1 rounded-lg bg-muted px-2 py-1"
                  >
                    <Icon
                      as={IconFileSpreadsheet}
                      size="xs"
                      className="text-foreground"
                    />
                    <Text size="2xs" className="font-medium text-foreground">
                      CSV
                    </Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => setFilters(DEFAULT_FILTERS)}
                  accessibilityLabel="Clear filters"
                  className="flex-row items-center gap-1 rounded-lg bg-muted px-2 py-1"
                >
                  <Icon
                    as={IconX}
                    size="xs"
                    className="text-muted-foreground"
                  />
                  <Text size="2xs" className="font-medium text-foreground">
                    Clear
                  </Text>
                </Pressable>
              </HStack>
            ) : null}
          </VStack>
        }
        renderSectionHeader={({ section }) => (
          <HStack className="mt-2 items-center justify-between px-1 py-1">
            <Text
              size="xs"
              bold
              className="uppercase tracking-wider text-muted-foreground"
            >
              {section.title}
            </Text>
            {section.expenseTotalMinor > 0 ? (
              <Box className="rounded-full bg-muted px-2.5 py-0.5">
                <Text size="xs" className="font-medium text-muted-foreground">
                  -
                  {formatMoney(
                    section.expenseTotalMinor,
                    settings.currencySymbol,
                    settings.currencyDecimals,
                  )}
                </Text>
              </Box>
            ) : null}
          </HStack>
        )}
        renderItem={({ item }) => (
          <TransactionRow
            transaction={item}
            settings={settings}
            onPress={() => router.push(`/transaction/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <VStack
            space="md"
            className="mt-6 items-center rounded-3xl border border-border bg-card px-6 py-8"
          >
            <Box className="h-12 w-12 items-center justify-center rounded-2xl bg-muted">
              <Icon
                as={hasActiveFilters ? IconSearch : IconReceipt}
                size="xl"
                className="text-primary"
              />
            </Box>
            <VStack space="xs" className="items-center">
              <Heading size="md" className="text-foreground">
                {hasActiveFilters ? "No matching entries" : "No entries yet"}
              </Heading>
              <Text size="sm" className="text-center text-muted-foreground">
                {hasActiveFilters
                  ? "Try adjusting your search or clearing the active filters."
                  : "Tap the + button below to record your first expense, income, or transfer."}
              </Text>
            </VStack>
            {hasActiveFilters ? (
              <Button
                size="lg"
                variant="outline"
                onPress={() => setFilters(DEFAULT_FILTERS)}
                className="mt-1 rounded-full px-6"
              >
                <ButtonText>Reset Filters</ButtonText>
              </Button>
            ) : (
              <Button
                size="lg"
                onPress={() => router.push("/transaction/new")}
                className="mt-1 rounded-full px-6"
              >
                <ButtonText>Log Entry</ButtonText>
              </Button>
            )}
          </VStack>
        }
      />

      <TransactionCommandModal
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
        hasActiveFilters={hasActiveFilters}
        items={filteredItems}
        settings={settings}
      />
    </ScreenContainer>
  );
}
