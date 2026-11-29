import { IconArrowRight, IconTransfer } from "@tabler/icons-react-native";

import { Box } from "@/components/ui/box";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { DualMoneyText } from "@/shared/components/DualMoneyText";
import { EntityIcon } from "@/shared/components/EntityIcon";
import type { AppSettings } from "@/shared/hooks/useSettings";
import { formatTime } from "@/shared/utils/date";
import { formatMoney } from "@/shared/utils/money";
import { cn } from "@gluestack-ui/utils/nativewind-utils";

import type { TransactionWithDetails } from "../types/transaction.types";

interface TransactionRowProps {
  transaction: TransactionWithDetails;
  settings: AppSettings;
  onPress: () => void;
  className?: string;
}

export function TransactionRow({
  transaction,
  settings,
  onPress,
  className,
}: TransactionRowProps) {
  const isTransfer = transaction.type === "transfer";

  const title = isTransfer
    ? `${transaction.accountName} → ${transaction.toAccountName ?? "Wallet"}`
    : (transaction.categoryName ?? "Uncategorized");

  const subtitle = isTransfer
    ? transaction.note || formatTime(transaction.transactedAt)
    : [
        transaction.note,
        transaction.accountName,
        formatTime(transaction.transactedAt),
      ]
        .filter(Boolean)
        .join(" · ");

  const amountColor =
    transaction.type === "income"
      ? "text-success"
      : transaction.type === "transfer"
        ? "text-info"
        : "text-destructive";

  return (
    <Pressable
      onPress={onPress}
      className={cn(
        "rounded-2xl border border-border bg-card px-3.5 py-3 data-[active=true]:bg-muted",
        className,
      )}
    >
      <HStack space="md" className="relative items-center justify-between">
        <Box className="absolute -top-7 left-1 h-8 w-8 items-center justify-center rounded-lg outline outline-border bg-card ring-5 ring-background">
          {isTransfer ? (
            <Icon as={IconTransfer} size="sm" className="text-foreground" />
          ) : (
            <EntityIcon
              icon={transaction.categoryIcon ?? "tag"}
              fallbackEmoji="🏷️"
              iconSize="sm"
              emojiSize="md"
            />
          )}
        </Box>
        <HStack space="md" className="flex-1 items-center pr-2 pt-4">
          <VStack className="flex-1">
            {isTransfer ? (
              <HStack space="xs" className="items-center">
                <Text
                  size="sm"
                  bold
                  isTruncated
                  numberOfLines={1}
                  className="shrink text-foreground"
                >
                  {transaction.accountName}
                </Text>
                <Icon
                  as={IconTransfer}
                  size="xs"
                  className="text-muted-foreground"
                />
                <Text
                  size="sm"
                  bold
                  isTruncated
                  numberOfLines={1}
                  className="shrink text-foreground"
                >
                  {transaction.toAccountName ?? "Wallet"}
                </Text>
              </HStack>
            ) : (
              <Text
                size="sm"
                bold
                isTruncated
                numberOfLines={1}
                className="text-foreground"
              >
                {title}
              </Text>
            )}
            <Text
              size="xs"
              isTruncated
              numberOfLines={1}
              className="mt-0.5 text-muted-foreground"
            >
              {subtitle}
            </Text>
          </VStack>
        </HStack>

        {isTransfer &&
        transaction.toAmountMinor !== null &&
        transaction.toAmountMinor !== undefined &&
        transaction.toAccountCurrencyCode ? (
          <VStack className="items-end">
            <Text size="sm" bold className={`tabular-nums ${amountColor}`}>
              {formatMoney(
                transaction.amountMinor,
                transaction.accountCurrencyCode,
                transaction.accountCurrencyDecimals,
              )}
            </Text>
            <HStack className="items-center gap-0.5">
              <Icon
                as={IconArrowRight}
                size="2xs"
                className="text-muted-foreground"
              />
              <Text size="2xs" className="tabular-nums text-muted-foreground">
                {formatMoney(
                  transaction.toAmountMinor,
                  transaction.toAccountCurrencyCode,
                  transaction.toAccountCurrencyDecimals ?? 2,
                )}
              </Text>
            </HStack>
          </VStack>
        ) : (
          <DualMoneyText
            amountMinor={transaction.amountMinor}
            currencySymbol={transaction.accountCurrencyCode}
            currencyDecimals={transaction.accountCurrencyDecimals}
            settings={settings}
            type={transaction.type}
            align="right"
            primarySize="sm"
            primaryClassName={amountColor}
          />
        )}
      </HStack>
    </Pressable>
  );
}
