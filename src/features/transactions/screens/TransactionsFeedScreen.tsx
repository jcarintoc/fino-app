import { IconReceipt } from "@tabler/icons-react-native";
import { router } from "expo-router";
import React from "react";
import { SectionList } from "react-native";

import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { ScreenContainer } from "@/shared/components/ScreenContainer";
import { useSettings } from "@/shared/hooks/useSettings";
import { formatMoney } from "@/shared/utils/money";

import { DailySummaryHeader } from "../components/DailySummaryHeader";
import { TransactionRow } from "../components/TransactionRow";
import { useTransactions } from "../hooks/useTransactions";

export function TransactionsFeedScreen() {
  const { groups, summary } = useTransactions();
  const { settings, updateSetting } = useSettings();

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
        contentContainerStyle={{ paddingBottom: 104, gap: 26 }}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <VStack space="md" className="w-full">
            <HStack className="items-center justify-between px-0.5 pt-1">
              <Heading size="2xl" bold className="text-foreground">
                Fino
              </Heading>
              <Box className="rounded-full border border-border bg-card px-3 py-1">
                <Text size="xs" className="font-medium text-muted-foreground">
                  {todayLabel}
                </Text>
              </Box>
            </HStack>

            <DailySummaryHeader
              summary={summary}
              currencySymbol={settings.currencySymbol}
              currencyDecimals={settings.currencyDecimals}
              hideBalances={settings.hideBalances}
              onToggleHide={() =>
                updateSetting(
                  "hide_balances",
                  settings.hideBalances ? "0" : "1",
                )
              }
            />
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
            currencySymbol={settings.currencySymbol}
            currencyDecimals={settings.currencyDecimals}
            onPress={() => router.push(`/transaction/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <VStack
            space="md"
            className="mt-6 items-center rounded-3xl border border-border bg-card px-6 py-8"
          >
            <Box className="h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
              <Icon as={IconReceipt} size="xl" className="text-primary" />
            </Box>
            <VStack space="xs" className="items-center">
              <Heading size="md" className="text-foreground">
                No entries yet
              </Heading>
              <Text size="sm" className="text-center text-muted-foreground">
                Tap the + button below to record your first expense, income, or
                transfer.
              </Text>
            </VStack>
            <Button
              size="lg"
              onPress={() => router.push("/transaction/new")}
              className="mt-1 rounded-full px-6"
            >
              <ButtonText>Log Entry</ButtonText>
            </Button>
          </VStack>
        }
      />
    </ScreenContainer>
  );
}
