import {
  IconAlertTriangle,
  IconChevronRight,
  IconFileSpreadsheet,
  IconReceipt,
  IconSearch,
  IconX,
} from "@tabler/icons-react-native";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useBudgetAlerts } from "@/features/analytics/hooks/useBudgetAlerts";
import { csvService } from "@/features/backup/csvService";
import { EntityIcon } from "@/shared/components/EntityIcon";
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

interface UpcomingRecurringCardProps {
  title: string;
  route: "/settings/recurring" | "/settings/installments";
  dueSoon: RecurringRule[];
  totalCount: number;
}

function UpcomingRecurringCard({
  title,
  route,
  dueSoon,
  totalCount,
}: UpcomingRecurringCardProps) {
  return (
    <Box className="gap-3 rounded-2xl border border-border bg-card p-4">
      <Pressable
        onPress={() => router.push(route)}
        accessibilityRole="button"
        accessibilityLabel={`Open ${title}`}
        className="flex-row items-center justify-between data-[active=true]:opacity-80"
      >
        <Text
          size="xs"
          bold
          className="uppercase tracking-wider text-muted-foreground"
        >
          {title}
        </Text>
        <HStack space="xs" className="items-center">
          <Text size="xs" className="font-medium text-muted-foreground">
            All
          </Text>
          <Icon
            as={IconChevronRight}
            size="xs"
            className="text-muted-foreground"
          />
        </HStack>
      </Pressable>

      {dueSoon.length > 0 ? (
        <VStack space="xs">
          {dueSoon.map((item) => {
            const isOverdue = daysUntilRenewal(item.nextRunAt) < 0;
            return (
              <Pressable
                key={item.id}
                onPress={() => router.push(`/settings/recurring/${item.id}`)}
                className="flex-row items-center justify-between rounded-xl bg-muted px-3 py-2.5 data-[active=true]:opacity-80"
              >
                <HStack space="sm" className="flex-1 items-center pr-2">
                  <EntityIcon
                    icon={item.categoryIcon ?? "🔁"}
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
                    {item.note || item.categoryName || item.accountName}
                  </Text>
                </HStack>
                <Text
                  size="xs"
                  className={`font-medium ${isOverdue ? "text-destructive" : "text-muted-foreground"}`}
                >
                  {item.totalPayments !== null
                    ? `${item.paidCount}/${item.totalPayments} · ${formatRenewalCountdown(item.nextRunAt)}`
                    : formatRenewalCountdown(item.nextRunAt)}
                </Text>
              </Pressable>
            );
          })}
        </VStack>
      ) : (
        <Pressable
          onPress={() => router.push(route)}
          className="rounded-xl bg-muted px-3 py-2.5 data-[active=true]:opacity-80"
        >
          <Text size="xs" className="text-muted-foreground">
            {totalCount > 0 ? "Nothing due in 7 days" : "Tap All to add"}
          </Text>
        </Pressable>
      )}
    </Box>
  );
}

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

  const allSubscriptions = activeSubscriptions.filter(
    (r) => r.totalPayments === null,
  );
  const allInstallments = activeSubscriptions.filter(
    (r) => r.totalPayments !== null,
  );
  const dueSoonSubscriptions = allSubscriptions.filter(
    (r) => daysUntilRenewal(r.nextRunAt) <= 7,
  );
  const dueSoonInstallments = allInstallments.filter(
    (r) => daysUntilRenewal(r.nextRunAt) <= 7,
  );

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });
  const pinnedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.max(0, scrollY.value) }],
  }));
  const sheetShadowStyle = useAnimatedStyle(() => {
    const progress = Math.min(1, Math.max(0, scrollY.value / 16));
    return {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: -6 },
      shadowRadius: 16,
      shadowOpacity: 0.25 * progress,
      elevation: 8 * progress,
    };
  });

  const sections = groups.map((g) => ({
    title: g.label,
    expenseTotalMinor: g.expenseTotalMinor,
    data: g.items,
  }));

  return (
    <Box style={{ paddingTop: insets.top }} className="flex-1 bg-background">
      <HStack className="items-center justify-between px-4 pb-3 pt-3">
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
                hasActiveFilters ? "text-primary" : "text-muted-foreground"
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

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <Animated.View style={[{ zIndex: 0 }, pinnedStyle]}>
          <VStack space="md" className="px-4 pb-4">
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
              <VStack space="sm">
                <UpcomingRecurringCard
                  title="Your subscriptions"
                  route="/settings/recurring"
                  dueSoon={dueSoonSubscriptions}
                  totalCount={allSubscriptions.length}
                />
                <UpcomingRecurringCard
                  title="Your installments"
                  route="/settings/installments"
                  dueSoon={dueSoonInstallments}
                  totalCount={allInstallments.length}
                />
              </VStack>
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
          </VStack>
        </Animated.View>

        <Animated.View
          style={[{ zIndex: 10 }, sheetShadowStyle]}
          className="flex-1 rounded-t-3xl bg-background px-4 pb-28 pt-2"
        >
          {hasActiveFilters ? (
            <HStack
              space="xs"
              className="mb-3 items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2"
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
                <Icon as={IconX} size="xs" className="text-muted-foreground" />
                <Text size="2xs" className="font-medium text-foreground">
                  Clear
                </Text>
              </Pressable>
            </HStack>
          ) : null}

          {sections.length === 0 ? (
            <VStack
              space="md"
              className="mt-4 items-center rounded-3xl border border-border bg-card px-6 py-8"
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
          ) : (
            sections.map((section, sectionIdx) => (
              <VStack key={section.title}>
                <VStack
                  className={`mb-5 gap-2.5 px-1 ${sectionIdx === 0 ? "mt-2" : "mt-7"}`}
                >
                  {sectionIdx > 0 ? <Divider /> : null}
                  <HStack className="items-center justify-between pt-0.5">
                    <Text
                      size="xs"
                      bold
                      className="uppercase tracking-wider text-foreground mb-2"
                    >
                      {section.title}
                    </Text>
                    {section.expenseTotalMinor > 0 ? (
                      <Box className="rounded-full bg-muted px-2.5 py-0.5">
                        <Text
                          size="xs"
                          className="font-medium text-muted-foreground"
                        >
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
                </VStack>
                <VStack className="gap-7">
                  {section.data.map((item) => (
                    <TransactionRow
                      key={item.id}
                      transaction={item}
                      settings={settings}
                      onPress={() => router.push(`/transaction/${item.id}`)}
                    />
                  ))}
                </VStack>
              </VStack>
            ))
          )}
        </Animated.View>
      </Animated.ScrollView>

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
    </Box>
  );
}
