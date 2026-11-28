import type { AppSettings } from "../hooks/useSettings";
import { normalizeCurrencyCode } from "./currency";

/**
 * Formats integer minor units (e.g., 1475) into a currency string (e.g., "$14.75").
 */
export function formatMoney(
  amountMinor: number,
  currencySymbol = "$",
  decimals = 2,
): string {
  const isNegative = amountMinor < 0;
  const major = Math.abs(amountMinor) / Math.pow(10, decimals);
  const formatted = major.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${isNegative ? "-" : ""}${currencySymbol === "AED" ? formatted + " " + currencySymbol : currencySymbol + formatted}`;
}

export function formatSignedMoney(
  amountMinor: number,
  type: "expense" | "income" | "transfer",
  currencySymbol = "$",
  decimals = 2,
): string {
  const formatted = formatMoney(
    Math.abs(amountMinor),
    currencySymbol,
    decimals,
  );
  if (type === "income") return `+${formatted}`;
  if (type === "expense") return `-${formatted}`;
  return formatted;
}

/**
 * Resolves the FX rate between two currencies using the user's configured rate and cached rates map.
 */
export function resolveRate(
  fromSymbolOrCode: string,
  toSymbolOrCode: string,
  settings: AppSettings,
): number | null {
  const fromCode = normalizeCurrencyCode(fromSymbolOrCode);
  const toCode = normalizeCurrencyCode(toSymbolOrCode);
  if (fromCode === toCode) return 1;

  const primaryCode = normalizeCurrencyCode(settings.currencySymbol);
  const secondaryCode = settings.secondaryCurrencySymbol
    ? normalizeCurrencyCode(settings.secondaryCurrencySymbol)
    : null;

  if (
    secondaryCode &&
    fromCode === primaryCode &&
    toCode === secondaryCode &&
    settings.exchangeRate > 0
  ) {
    return settings.exchangeRate;
  }

  if (
    secondaryCode &&
    fromCode === secondaryCode &&
    toCode === primaryCode &&
    settings.exchangeRate > 0
  ) {
    return 1 / settings.exchangeRate;
  }

  const fromRate = fromCode === primaryCode ? 1 : settings.ratesMap[fromCode];
  const toRate = toCode === primaryCode ? 1 : settings.ratesMap[toCode];
  if (
    typeof fromRate === "number" &&
    fromRate > 0 &&
    typeof toRate === "number" &&
    toRate > 0
  ) {
    return toRate / fromRate;
  }

  return null;
}

/**
 * Converts an amount from a source currency into the target currency, returning null if no rate is available.
 */
export function convertBetweenCurrencies(
  amountMinor: number,
  fromSymbolOrCode: string,
  fromDecimals: number,
  toSymbolOrCode: string,
  toDecimals: number,
  settings: AppSettings,
): number | null {
  const rate = resolveRate(fromSymbolOrCode, toSymbolOrCode, settings);
  if (rate === null || !Number.isFinite(rate) || rate <= 0) return null;
  const fromMajor = amountMinor / Math.pow(10, fromDecimals);
  return Math.round(fromMajor * rate * Math.pow(10, toDecimals));
}

/**
 * Returns the "other" currency (secondary if amount is in primary, or primary otherwise) for dual display.
 */
export function getCounterpartDisplay(
  amountMinor: number,
  nativeSymbol: string,
  nativeDecimals: number,
  settings: AppSettings,
): { symbol: string; decimals: number; minor: number } | null {
  if (!settings.secondaryCurrencySymbol) return null;

  const nativeCode = normalizeCurrencyCode(nativeSymbol);
  const primaryCode = normalizeCurrencyCode(settings.currencySymbol);
  const secondaryCode = normalizeCurrencyCode(settings.secondaryCurrencySymbol);
  if (primaryCode === secondaryCode) return null;

  const targetSymbol =
    nativeCode === primaryCode
      ? settings.secondaryCurrencySymbol
      : settings.currencySymbol;
  const targetDecimals =
    nativeCode === primaryCode
      ? settings.secondaryCurrencyDecimals
      : settings.currencyDecimals;

  const converted = convertBetweenCurrencies(
    amountMinor,
    nativeSymbol,
    nativeDecimals,
    targetSymbol,
    targetDecimals,
    settings,
  );
  if (converted === null) return null;

  return {
    symbol: targetSymbol,
    decimals: targetDecimals,
    minor: converted,
  };
}

/**
 * Parses a decimal string (e.g., "-14.75" or "14.75") into integer minor units.
 */
export function parseMoneyToMinor(
  rawValue: string,
  decimals = 2,
): number | null {
  const cleaned = rawValue.replace(/,/g, "").trim();
  if (!cleaned || !/^-?\d+(\.\d*)?$/.test(cleaned)) return null;
  const parsed = Number.parseFloat(cleaned);
  if (!Number.isFinite(parsed)) return null;
  return Math.round(parsed * Math.pow(10, decimals));
}

/**
 * Returns the rounded percentage change from `previous` to `current`, or null when `previous` is zero/negative.
 */
export function percentChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}
