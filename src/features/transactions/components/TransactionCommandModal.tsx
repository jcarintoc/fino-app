import {
  IconArrowRight,
  IconChevronDown,
  IconTransfer,
  IconX,
} from "@tabler/icons-react-native";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView } from "react-native";

import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { ScrollView as GluestackScrollView } from "@/components/ui/scroll-view";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { CategoryFilterPicker } from "@/features/categories/components/CategoryFilterPicker";
import { WalletPicker } from "@/features/wallets/components/WalletPicker";
import {
  CommandDialog,
  CommandInput,
  CommandItem,
} from "@/shared/components/Command";
import { getIconComponent } from "@/shared/constants/iconMap";
import type { AppSettings } from "@/shared/hooks/useSettings";
import { formatTime, getDayLabel, toLocalDateKey } from "@/shared/utils/date";
import { formatSignedMoney } from "@/shared/utils/money";

import type {
  DateFilterPreset,
  TransactionFilters,
  TransactionType,
  TransactionWithDetails,
} from "../types/transaction.types";

interface TransactionCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: TransactionFilters;
  onChange: (next: TransactionFilters) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  items: TransactionWithDetails[];
  settings: AppSettings;
}

type FilterFacet = "period" | "type" | "wallet" | "category";

const DATE_PRESETS: { key: DateFilterPreset; label: string }[] = [
  { key: "all", label: "All Time" },
  { key: "today", label: "Today" },
  { key: "week", label: "7 Days" },
  { key: "month", label: "This Month" },
];

const TYPE_OPTIONS: { key: TransactionType | "all"; label: string }[] = [
  { key: "all", label: "All Types" },
  { key: "expense", label: "Expense" },
  { key: "income", label: "Income" },
  { key: "transfer", label: "Transfer" },
];

export function TransactionCommandModal({
  isOpen,
  onClose,
  filters,
  onChange,
  onReset,
  hasActiveFilters,
  items,
  settings,
}: TransactionCommandModalProps) {
  const [activeFacet, setActiveFacet] = useState<FilterFacet | null>(null);

  const close = () => {
    setActiveFacet(null);
    onClose();
  };

  const periodLabel =
    DATE_PRESETS.find((d) => d.key === filters.datePreset)?.label ?? "Period";
  const typeLabel =
    TYPE_OPTIONS.find((t) => t.key === filters.type)?.label ?? "Type";

  const facets: {
    key: FilterFacet;
    label: string;
    isActive: boolean;
    hidden?: boolean;
  }[] = [
    {
      key: "period",
      label: filters.datePreset === "all" ? "Period" : periodLabel,
      isActive: filters.datePreset !== "all",
    },
    {
      key: "type",
      label: filters.type === "all" ? "Type" : typeLabel,
      isActive: filters.type !== "all",
    },
    {
      key: "wallet",
      label: filters.accountId ? "Wallet · 1" : "Wallet",
      isActive: filters.accountId !== null,
    },
    {
      key: "category",
      label: filters.categoryId ? "Category · 1" : "Category",
      isActive: filters.categoryId !== null,
      hidden: filters.type === "transfer",
    },
  ];

  const pillFacet =
    activeFacet === "period"
      ? {
          options: DATE_PRESETS,
          activeKey: filters.datePreset,
          onPick: (key: string) =>
            onChange({ ...filters, datePreset: key as DateFilterPreset }),
        }
      : activeFacet === "type"
        ? {
            options: TYPE_OPTIONS,
            activeKey: filters.type,
            onPick: (key: string) => {
              const nextType = key as TransactionType | "all";
              onChange({
                ...filters,
                type: nextType,
                categoryId: nextType === "transfer" ? null : filters.categoryId,
              });
            },
          }
        : null;

  const previewItems = items.slice(0, 20);

  return (
    <CommandDialog isOpen={isOpen} onClose={close}>
      <CommandInput
        value={filters.query}
        onChangeText={(query) => onChange({ ...filters, query })}
        placeholder="Search entries..."
        onClose={close}
      />

      <Box className="py-2">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12, gap: 6 }}
        >
          <HStack space="xs" className="items-center">
            {facets
              .filter((f) => !f.hidden)
              .map((facet) => {
                const expanded = activeFacet === facet.key;
                const highlighted = expanded || facet.isActive;
                return (
                  <Pressable
                    key={facet.key}
                    onPress={() =>
                      setActiveFacet((prev) =>
                        prev === facet.key ? null : facet.key,
                      )
                    }
                    className={`flex-row items-center gap-1 rounded-full border px-3 py-1.5 ${
                      highlighted
                        ? "border-primary bg-primary/10"
                        : "border-border bg-card"
                    }`}
                  >
                    <Text
                      size="xs"
                      bold={highlighted}
                      className={
                        highlighted ? "text-primary" : "text-foreground"
                      }
                    >
                      {facet.label}
                    </Text>
                    <Icon
                      as={IconChevronDown}
                      size="2xs"
                      className={
                        highlighted ? "text-primary" : "text-muted-foreground"
                      }
                    />
                  </Pressable>
                );
              })}

            {hasActiveFilters ? (
              <Pressable
                onPress={() => {
                  setActiveFacet(null);
                  onReset();
                }}
                className="flex-row items-center gap-1 rounded-full bg-muted px-2.5 py-1.5"
              >
                <Icon as={IconX} size="2xs" className="text-muted-foreground" />
                <Text size="xs" className="font-medium text-foreground">
                  Clear
                </Text>
              </Pressable>
            ) : null}
          </HStack>
        </ScrollView>

        {pillFacet ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 8 }}
          >
            <HStack space="xs">
              {pillFacet.options.map((opt) => {
                const active = pillFacet.activeKey === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => {
                      pillFacet.onPick(opt.key);
                      setActiveFacet(null);
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 ${
                      active
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background"
                    }`}
                  >
                    <Text
                      size="xs"
                      bold={active}
                      className={active ? "text-primary" : "text-foreground"}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </HStack>
          </ScrollView>
        ) : null}

        {activeFacet === "wallet" ? (
          <Box className="px-3 pt-2">
            <WalletPicker
              selectedId={filters.accountId}
              onSelect={(id) => {
                onChange({
                  ...filters,
                  accountId: filters.accountId === id ? null : id,
                });
                setActiveFacet(null);
              }}
            />
          </Box>
        ) : null}

        {activeFacet === "category" && filters.type !== "transfer" ? (
          <Box className="px-3 pt-2">
            <CategoryFilterPicker
              type={filters.type === "all" ? undefined : filters.type}
              selectedId={filters.categoryId}
              onSelect={(categoryId) => {
                onChange({ ...filters, categoryId });
                setActiveFacet(null);
              }}
            />
          </Box>
        ) : null}
      </Box>

      <Divider />

      <GluestackScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-2"
      >
        <VStack className="py-1.5">
          <Text
            size="2xs"
            bold
            className="px-3.5 pb-1.5 pt-1 uppercase tracking-wider text-muted-foreground"
          >
            Entries ({items.length})
          </Text>

          {previewItems.length === 0 ? (
            <Box className="items-center py-8">
              <Text size="sm" className="text-muted-foreground">
                No matching entries.
              </Text>
            </Box>
          ) : (
            previewItems.map((txn) => {
              const isTransfer = txn.type === "transfer";
              const label = isTransfer ? (
                <HStack space="xs" className="items-center translate-y-2">
                  <Text
                    size="sm"
                    isTruncated
                    numberOfLines={1}
                    className="shrink font-medium text-foreground"
                  >
                    {txn.accountName}
                  </Text>
                  <Icon
                    as={IconArrowRight}
                    size="xs"
                    className="text-muted-foreground"
                  />
                  <Text
                    size="sm"
                    isTruncated
                    numberOfLines={1}
                    className="shrink font-medium text-foreground"
                  >
                    {txn.toAccountName ?? "Wallet"}
                  </Text>
                </HStack>
              ) : (
                (txn.categoryName ?? "Uncategorized")
              );
              const subtitle = [
                txn.note,
                isTransfer ? null : txn.accountName,
                `${getDayLabel(toLocalDateKey(txn.transactedAt))} · ${formatTime(txn.transactedAt)}`,
              ]
                .filter(Boolean)
                .join(" · ");

              const amountColor =
                txn.type === "income"
                  ? "text-primary"
                  : txn.type === "transfer"
                    ? "text-info"
                    : "text-foreground";

              return (
                <CommandItem
                  key={txn.id}
                  label={label}
                  subtitle={subtitle}
                  leading={
                    <Box className="h-8 w-8 items-center justify-center rounded-lg bg-muted">
                      <Icon
                        as={
                          isTransfer
                            ? IconTransfer
                            : getIconComponent(txn.categoryIcon ?? "tag")
                        }
                        size="sm"
                        className="text-foreground"
                      />
                    </Box>
                  }
                  trailing={
                    <Text size="xs" bold className={amountColor}>
                      {formatSignedMoney(
                        txn.amountMinor,
                        txn.type,
                        txn.accountCurrencyCode || settings.currencySymbol,
                        txn.accountCurrencyDecimals ??
                          settings.currencyDecimals,
                      )}
                    </Text>
                  }
                  onPress={() => {
                    close();
                    router.push(`/transaction/${txn.id}`);
                  }}
                />
              );
            })
          )}
        </VStack>
      </GluestackScrollView>

      <Divider />
      <HStack className="items-center justify-between px-3.5 py-2.5">
        <Text size="xs" className="text-muted-foreground">
          {items.length} {items.length === 1 ? "entry" : "entries"}
        </Text>
        <Button size="sm" onPress={close} className="rounded-lg">
          <ButtonText>{hasActiveFilters ? "Apply to Feed" : "Done"}</ButtonText>
        </Button>
      </HStack>
    </CommandDialog>
  );
}
