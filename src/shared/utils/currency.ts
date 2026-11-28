export interface CurrencyPreset {
  code: string;
  symbol: string;
  decimals: number;
  label: string;
}

export const CURRENCY_PRESETS: CurrencyPreset[] = [
  { code: 'AED', symbol: 'AED', decimals: 2, label: 'AED' },
  { code: 'PHP', symbol: '₱', decimals: 2, label: 'PHP (₱)' },
  { code: 'USD', symbol: '$', decimals: 2, label: 'USD ($)' },
  { code: 'EUR', symbol: '€', decimals: 2, label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', decimals: 2, label: 'GBP (£)' },
  { code: 'JPY', symbol: '¥', decimals: 0, label: 'JPY (¥)' },
];

/**
 * Normalizes a currency symbol or ISO code (e.g. "₱" -> "PHP", "$" -> "USD").
 */
export function normalizeCurrencyCode(symbolOrCode: string): string {
  const trimmed = symbolOrCode.trim();
  const upper = trimmed.toUpperCase();
  const match = CURRENCY_PRESETS.find((p) => p.symbol === trimmed || p.code === upper);
  return match ? match.code : upper;
}

export function getDefaultCurrencyDecimals(codeOrSymbol: string): number {
  const code = normalizeCurrencyCode(codeOrSymbol);
  const preset = CURRENCY_PRESETS.find((p) => p.code === code);
  return preset ? preset.decimals : 2;
}

export interface ExchangeRateResult {
  rate: number;
  rates: Record<string, number>;
  updatedAt: string;
}

/**
 * Fetches live FX rates from open.er-api.com (no API key required).
 * Returns null if offline or if the target currency is unavailable.
 */
export async function fetchExchangeRates(
  baseSymbolOrCode: string,
  targetSymbolOrCode: string,
): Promise<ExchangeRateResult | null> {
  const baseCode = normalizeCurrencyCode(baseSymbolOrCode);
  const targetCode = normalizeCurrencyCode(targetSymbolOrCode);

  if (baseCode === targetCode) {
    return {
      rate: 1,
      rates: { [baseCode]: 1 },
      updatedAt: new Date().toISOString(),
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(
      `https://open.er-api.com/v6/latest/${encodeURIComponent(baseCode)}`,
      { signal: controller.signal },
    );
    if (!res.ok) return null;

    const json = (await res.json()) as {
      result?: string;
      rates?: Record<string, number>;
    };
    if (json.result !== 'success' || !json.rates) return null;

    const targetRate = json.rates[targetCode];
    if (typeof targetRate !== 'number' || !Number.isFinite(targetRate) || targetRate <= 0) {
      return null;
    }

    return {
      rate: targetRate,
      rates: json.rates,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
