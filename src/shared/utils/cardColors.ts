export interface CardColorPreset {
  key: string;
  label: string;
}

export const CARD_COLOR_PRESETS: CardColorPreset[] = [
  { key: 'default', label: 'Theme' },
  { key: '#171717', label: 'Obsidian' },
  { key: '#1E3A8A', label: 'Navy' },
  { key: '#14532D', label: 'Forest' },
  { key: '#7F1D1D', label: 'Burgundy' },
  { key: '#334155', label: 'Slate' },
  { key: '#451A03', label: 'Espresso' },
  { key: '#F5F5F4', label: 'Sand' },
];

export function isValidHexColor(value: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(value.trim());
}

/**
 * Returns true when a 6-digit hex color is perceptually light and needs dark ink.
 */
export function isLightHexColor(hex: string): boolean {
  const clean = hex.trim().replace('#', '');
  if (clean.length !== 6) return false;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 155;
}
