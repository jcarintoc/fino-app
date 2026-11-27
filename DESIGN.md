---
name: Fino App
description: Crisp, flat-and-tactile personal finance ledger powered by Gluestack UI v5, monochrome @theme inline semantic tokens, and Google Sans typography.
colors:
  paper-canvas: "#FAFAFA"
  pure-surface: "#FFFFFF"
  muted-surface: "#F5F5F5"
  hairline-border: "#E5E5E5"
  ink-primary: "#171717"
  ink-foreground: "#0A0A0A"
  slate-muted: "#737373"
  crimson-alert: "#E11D48"
  cobalt-transfer: "#2563EB"
  amber-warning: "#D97706"
typography:
  display:
    fontFamily: "Google Sans"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Google Sans"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Google Sans"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "normal"
  body:
    fontFamily: "Google Sans"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Google Sans"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.05em"
rounded:
  md: "8px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
---

# Design System: Fino App

## Overview

**Creative North Star: "Monochrome Ledger"**

Fino is a crisp, focused financial instrument built around high-contrast black-and-white clarity and quiet confidence. Every surface is restrained and scannable so balances, categories, and daily spending totals register at a glance without visual noise.

Built on Gluestack UI v5 and Tailwind v4 `@theme inline` semantic tokens in `src/global.css`, the interface pairs flat, hairline-bordered cards with high-contrast monochrome ink on light paper (and deep neutral black in dark mode). Color is reserved strictly for semantic meaning: cobalt (`--info`) for transfers, and crimson (`--destructive`) for destructive confirmations and validation errors.

**Key Characteristics:**
- Monochrome Black & White palette with automatic light and dark mode parity via `@media (prefers-color-scheme: dark)` in `src/global.css`
- Flat & Tactile surfaces defined by 1px hairline borders (`border-border`) and generous `12px–16px` rounding (zero drop shadows or gradients)
- Google Sans (`GoogleSans_400Regular`, `500Medium`, `600SemiBold`, `700Bold`) mapped through `@theme inline` and `.font-*` utilities
- Tabular numerals (`tabular-nums`) on all monetary totals, balances, and numpad keys
- One-handed thumb-zone ergonomics with a centered Quick-Log FAB and anchored numpad

## Semantic Tokens (`src/global.css`)

All UI colors resolve through `@theme inline` CSS custom properties:
- `bg-primary` / `text-primary-foreground`: Rich black (`23 23 23`) with white text in light mode; crisp white (`250 250 250`) with dark text in dark mode. Used for hero balance cards (`DailySummaryHeader`, `WalletsScreen`), primary CTAs, active switches, and the Quick-Log `+` FAB.
- `bg-background` / `text-foreground`: Screen canvas (`#FAFAFA` light / `#0A0A0A` dark) and primary text (`#0A0A0A` light / `#FAFAFA` dark).
- `bg-card` / `text-card-foreground`: Elevated card and input surfaces (`#FFFFFF` light / `#171717` dark).
- `bg-muted` / `text-muted-foreground`: Secondary fills, icon wells, and metadata labels.
- `bg-accent` / `text-accent-foreground`: Hover/highlight surfaces.
- `bg-destructive` / `text-destructive-foreground`: Validation errors and destructive confirmations.
- `text-info`: Inter-wallet transfers (`TransactionRow` & `TransactionForm`).
- `border-border` / `border-input` / `ring-ring`: 1px structural hairlines and focus rings.

### Named Rules
**The Semantic-Only Rule.** Every color in UI components must resolve through semantic tokens (`bg-primary`, `bg-card`, `text-foreground`, `text-muted-foreground`, `text-info`, `text-destructive`, `border-border`). Raw Tailwind palette scales (`zinc-*`, `emerald-*`, `neutral-*`, `gray-*`, `bg-white`, `text-white`) and hardcoded hex colors are prohibited in UI code.

**The Flat Hairline Rule.** Cards, list rows, picker chips, and active segmented pills use `1px` soft `border-border` separation with zero drop shadows and zero gradients.
