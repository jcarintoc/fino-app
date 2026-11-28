import type { TextStyle } from "react-native";

import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import type { AppSettings } from "@/shared/hooks/useSettings";
import {
  formatMoney,
  formatSignedMoney,
  getCounterpartDisplay,
} from "@/shared/utils/money";

interface DualMoneyTextProps {
  amountMinor: number;
  currencySymbol: string;
  currencyDecimals: number;
  settings: AppSettings;
  type?: "expense" | "income" | "transfer";
  hideBalances?: boolean;
  align?: "left" | "right" | "center";
  primaryClassName?: string;
  secondaryClassName?: string;
  primaryStyle?: TextStyle;
  secondaryStyle?: TextStyle;
  primarySize?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";
  bold?: boolean;
}

/**
 * Renders a monetary amount with an optional extra-small converted equivalent below it
 * when a secondary currency is configured.
 */
export function DualMoneyText({
  amountMinor,
  currencySymbol,
  currencyDecimals,
  settings,
  type,
  hideBalances = false,
  align = "right",
  primaryClassName = "text-foreground",
  secondaryClassName = "text-muted-foreground",
  primaryStyle,
  secondaryStyle,
  primarySize = "md",
  bold = true,
}: DualMoneyTextProps) {
  const primaryText = hideBalances
    ? "••••"
    : type
      ? formatSignedMoney(amountMinor, type, currencySymbol, currencyDecimals)
      : formatMoney(amountMinor, currencySymbol, currencyDecimals);

  const counterpart = hideBalances
    ? null
    : getCounterpartDisplay(amountMinor, currencySymbol, currencyDecimals, settings);

  const alignClass =
    align === "right"
      ? "items-end"
      : align === "center"
        ? "items-center"
        : "items-start";

  const secondaryText = counterpart
    ? `≈ ${
        type
          ? formatSignedMoney(
              counterpart.minor,
              type,
              counterpart.symbol,
              counterpart.decimals,
            )
          : formatMoney(
              counterpart.minor,
              counterpart.symbol,
              counterpart.decimals,
            )
      }`
    : null;

  return (
    <VStack className={alignClass}>
      <Text
        size={primarySize}
        bold={bold}
        style={primaryStyle}
        className={`tabular-nums ${primaryClassName}`}
      >
        {primaryText}
      </Text>
      {secondaryText ? (
        <Text
          size="xs"
          style={secondaryStyle}
          className={`tabular-nums ${secondaryClassName}`}
        >
          {secondaryText}
        </Text>
      ) : null}
    </VStack>
  );
}
