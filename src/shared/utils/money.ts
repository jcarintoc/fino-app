/**
 * Formats integer minor units (e.g., 1475) into a currency string (e.g., "$14.75").
 */
export function formatMoney(
  amountMinor: number,
  currencySymbol = '$',
  decimals = 2,
): string {
  const isNegative = amountMinor < 0;
  const major = Math.abs(amountMinor) / Math.pow(10, decimals);
  const formatted = major.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${isNegative ? '-' : ''}${currencySymbol}${formatted}`;
}

/**
 * Parses a decimal string (e.g., "-14.75" or "14.75") into integer minor units.
 */
export function parseMoneyToMinor(
  rawValue: string,
  decimals = 2,
): number | null {
  const cleaned = rawValue.replace(/,/g, '').trim();
  if (!cleaned || !/^-?\d+(\.\d*)?$/.test(cleaned)) return null;
  const parsed = Number.parseFloat(cleaned);
  if (!Number.isFinite(parsed)) return null;
  return Math.round(parsed * Math.pow(10, decimals));
}
