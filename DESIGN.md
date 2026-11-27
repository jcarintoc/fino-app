---
name: Fino App
description: Crisp, flat-and-tactile personal finance ledger powered by Gluestack UI v5 and emerald semantic tokens.
colors:
  emerald-vault: "#059669"
  emerald-bright: "#10B981"
  mint-wash: "#ECFDF5"
  emerald-forest: "#047857"
  paper-canvas: "#FAFAFA"
  pure-surface: "#FFFFFF"
  muted-surface: "#F4F4F5"
  hairline-border: "#E8E8EB"
  graphite-ink: "#18181B"
  slate-muted: "#71717A"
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
components:
  button-primary:
    backgroundColor: "{colors.emerald-vault}"
    textColor: "{colors.pure-surface}"
    rounded: "{rounded.lg}"
    height: "48px"
    padding: "12px 16px"
  button-secondary:
    backgroundColor: "{colors.muted-surface}"
    textColor: "{colors.graphite-ink}"
    rounded: "{rounded.lg}"
    height: "40px"
    padding: "8px 16px"
  button-destructive:
    backgroundColor: "{colors.crimson-alert}"
    textColor: "{colors.pure-surface}"
    rounded: "{rounded.lg}"
    height: "36px"
    padding: "8px 12px"
  button-outline:
    backgroundColor: "{colors.pure-surface}"
    textColor: "{colors.graphite-ink}"
    rounded: "{rounded.lg}"
    height: "36px"
    padding: "8px 12px"
  card-surface:
    backgroundColor: "{colors.pure-surface}"
    textColor: "{colors.graphite-ink}"
    rounded: "{rounded.xl}"
    padding: "16px"
  card-hero:
    backgroundColor: "{colors.emerald-vault}"
    textColor: "{colors.pure-surface}"
    rounded: "{rounded.xl}"
    padding: "16px"
  input-field:
    backgroundColor: "{colors.pure-surface}"
    textColor: "{colors.graphite-ink}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "4px 12px"
---

# Design System: Fino App

## Overview

**Creative North Star: "The Emerald Vault"**

Fino is a crisp, focused financial instrument built around emerald clarity and quiet confidence. Every surface is restrained and scannable so balances, categories, and daily spending totals register at a glance without visual noise.

Built on Gluestack UI v5 and Tailwind v4 CSS-first semantic tokens, the interface pairs flat, hairline-bordered cards with high-contrast graphite ink on light paper (and deep zinc-black in dark mode). Color is reserved for meaning: emerald for net balances, income, and primary actions; cobalt for transfers; and crimson for destructive confirmations and validation errors.

**Key Characteristics:**
- Crisp Mint & Graphite palette with automatic light and dark mode parity via `@media (prefers-color-scheme: dark)`
- Flat & Tactile surfaces defined by 1px hairline borders (`border-border`) and generous `12px–16px` rounding
- Tabular numerals (`tabular-nums`) on all monetary totals, balances, and numpad keys
- One-handed thumb-zone ergonomics with a centered Quick-Log FAB and anchored numpad

## Colors

The palette pairs a restrained Crisp Mint & Graphite neutral base with purposeful, high-contrast semantic accents.

### Primary
- **Emerald Vault** (`emerald-vault`): Primary brand accent used for hero net-balance cards (`DailySummaryHeader`, `WalletsScreen`), primary Save/Add CTAs, active wallet/category selection borders, income amounts, and the Quick-Log FAB. Shifts to **Emerald Bright** (`emerald-bright`) in dark mode for crisp contrast.
- **Mint Wash** (`mint-wash`): Soft tinted surface (`10%` primary alpha or accent wash) behind selected wallet pills, selected category tiles, and selected analytics breakdown cards, paired with **Emerald Forest** (`emerald-forest`) text.

### Secondary
- **Cobalt Transfer** (`cobalt-transfer`): Reserved strictly for inter-wallet transfers (`TransactionRow` transfer icon badge and signed transfer amounts) so transfers remain visually distinct from income and spending.
- **Amber Warning** (`amber-warning`): Reserved for archive/caution indicators and switch states when archiving wallets.

### Neutral
- **Paper Canvas** (`paper-canvas`): App-wide screen background (`bg-background`), shifting to deep zinc (`#09090B`) in dark mode.
- **Pure Surface** (`pure-surface`): Elevated card and input surface (`bg-card`), shifting to dark graphite (`#18181B`) in dark mode.
- **Muted Surface** (`muted-surface`): Secondary button fills, segmented control tracks, and utility numpad keys (`bg-muted`), shifting to `#27272A` in dark mode.
- **Hairline Border** (`hairline-border`): 1px structural borders (`border-border`) and horizontal dividers, shifting to `#27272A` in dark mode.
- **Graphite Ink** (`graphite-ink`): Primary body text, headings, and expense amounts (`text-foreground`), shifting to `#F4F4F5` in dark mode.
- **Slate Muted** (`slate-muted`): Secondary metadata, timestamps, section headers, and placeholder text (`text-muted-foreground`), shifting to `#A1A1AA` in dark mode.
- **Crimson Alert** (`crimson-alert`): Validation errors (`FormControlError`) and destructive confirmation actions (`AlertDialog` delete/restore buttons).

### Named Rules
**The Semantic-Only Rule.** Every color in UI components must resolve through semantic tokens (`bg-primary`, `bg-card`, `text-foreground`, `text-muted-foreground`, `text-info`, `text-destructive`, `border-border`). Raw Tailwind palette scales (`zinc-*`, `emerald-*`, `gray-*`) are prohibited in screen and feature code.

**The Meaning-First Accent Rule.** Emerald is reserved for primary actions, active selections, income, and net-balance hero cards—never decorative backgrounds.

## Typography

**Display & Body Font:** Google Sans (`GoogleSans_400Regular`, `GoogleSans_500Medium`, `GoogleSans_600SemiBold`, `GoogleSans_700Bold` via `@expo-google-fonts/google-sans`)
**Numeric Treatment:** `tabular-nums` applied to all currency totals, balances, percentages, and numpad keys.

**Character:** Google Sans carries every role from hero balance totals to compact section labels, giving numbers and category names geometric warmth without decorative display-font friction.

### Hierarchy
- **Display** (`700`, `36px`, line-height `1.15`, tracking `-0.02em`): Hero net balance totals (`DailySummaryHeader`, `WalletsScreen`, `AnalyticsScreen`) and Quick-Log amount readout (`Heading size="3xl"` / `"4xl"`).
- **Headline** (`700`, `24px`, line-height `1.25`, tracking `-0.01em`): Top-level tab titles (`Wallets`, `Analytics`, `Settings`) via `Heading size="2xl"`.
- **Title** (`600`, `18px`, line-height `1.35`): Modal headers (`Quick Log`, `New Wallet`) and card section headings (`Currency & Display`, `Categories`, `Backup & Restore`).
- **Body** (`400–600`, `14px–16px`, line-height `1.5`): Transaction titles, wallet names, settings rows, and input fields (`Text size="sm"` / `"md"`).
- **Label** (`600`, `12px`, line-height `1.3`, tracking `0.05em`, uppercase): Day group headers, hero card eyebrows (`Total Balance`), and form field labels (`Text size="xs"`).

### Named Rules
**The Tabular Balance Rule.** Every monetary amount, percentage, and numpad key must use `tabular-nums` so digits align vertically across rows and never jitter while typing.

## Layout

All screens use `ScreenContainer` with safe-area top inset padding, `16px` horizontal gutters (`px-4`), `12px` top padding (`pt-3`), and `96px` bottom scroll clearance (`pb-24`) above the 64px bottom tab bar.

- **Stack Rhythm:** Vertical sections separate at `16px` (`gap-4`); related items inside lists or cards group at `8px–12px` (`VStack space="sm"` / `"md"`); compact metadata pairs at `4px` (`space="xs"`).
- **Grid & Pickers:** Category selection uses a 3-column wrap grid (`w-[31.5%] gap-2`); wallet selection uses a horizontal scrolling chip strip (`WalletPicker`); the Quick-Log modal pins the `Numpad` and full-width `Save` button in the lower thumb zone while keeping pickers and note input scrollable above.

## Elevation & Depth

Surfaces are **strictly flat (no drop shadows)** on cards, pills, inputs, and buttons. Depth and separation are communicated exclusively through surface value contrast (`bg-card` resting on `bg-background`) and soft `1px` hairline borders (`#E8E8EB` light / `#34343A` dark, never dark or heavy borders).

### Named Rules
**The Flat Hairline Rule.** Cards, list rows, picker chips, and active segmented pills use `1px` soft `border-border` separation with zero drop shadows.

## Shapes

Fino uses a friendly, structured corner scale where nested elements step down in radius:
- **Cards, List Rows, Category Tiles & Hero Banners (`16px` / `rounded-2xl`):** Primary content containers and interactive rows.
- **Buttons, Inputs, Numpad Keys & Segmented Tracks (`12px` / `rounded-xl`):** Actionable controls and form fields (`rounded-lg` `8px` for active inner pills and compact buttons).
- **Icon Badges, Color Swatches & Quick-Log FAB (`9999px` / `rounded-full`):** Monochrome circular icon wells (`32px–44px`) using `bg-muted` with `text-foreground` (or `bg-primary/15` with `text-primary` when selected) — no rainbow/colorful icon fills and no gradients.

## Components

Every UI primitive is imported from `@/components/ui/` (Gluestack UI v5) and composed using compound sub-components (`ButtonText`, `ButtonIcon`, `InputSlot`, `InputIcon`, `InputField`, `FormControlLabel`, `FormControlError`, `AlertDialogContent`).

### Buttons
- **Shape:** `12px` rounded corners (`rounded-xl`) on full-width primary CTAs (`48px` height) and `8px` (`rounded-md`/`rounded-lg`) on compact inline actions.
- **Primary:** `Emerald Vault` background (`bg-primary`) with white text (`text-primary-foreground`), dimming smoothly on press.
- **Secondary / Outline / Ghost:** `Muted Surface` (`bg-muted`) for secondary actions (`Restore`), hairline-bordered `Pure Surface` for cancel buttons, and transparent `ghost` icon buttons (`40px` min hit area) for header close/archive/month navigation.
- **Destructive:** `Crimson Alert` (`bg-destructive`) reserved for irreversible `AlertDialog` confirmations (`Delete`, `Restore`).

### Chips & Pickers
- **Style:** `12px` rounded (`rounded-xl`) pills with `1px` border (`border-border` on `bg-card` when unselected).
- **State:** Active selection switches to `1px` `Emerald Vault` border (`border-primary`) with `10%` emerald wash (`bg-primary/10`) and bold emerald label.

### Cards / Containers
- **Corner Style:** `16px` (`rounded-2xl`).
- **Background:** `Pure Surface` (`bg-card`) for standard sections; `Emerald Vault` (`bg-primary`, borderless) for net-balance hero cards.
- **Internal Padding:** `16px` (`p-4`) on standard cards, `12px–14px` (`p-3` / `p-3.5`) on compact list rows and progress cards.

### Inputs / Fields
- **Style:** `44px` height (`h-11`, `40px` compact) with `1px` `border-border` on `bg-card` (or `bg-background` inside cards) and `12px` radius (`rounded-xl`).
- **Focus:** Border shifts to `Emerald Vault` (`border-ring`).
- **Error:** Wrapped in `FormControl isInvalid` with `FormControlErrorIcon` and `FormControlErrorText` in `Crimson Alert` (`text-destructive`).

### Navigation
- **Bottom Tab Bar:** `64px` height, flat top hairline (`borderTopColor`), `Emerald Vault` active tint, `Slate Muted` inactive tint, and a raised `48px` circular `Emerald Vault` `+` Quick-Log button centered in the bar.

### Signature Component: Thumb-Zone Numpad & Quick-Log Stage
- **Layout:** A segmented type switcher (`Expense` | `Income` | `Transfer`), a direction-colored tabular amount card, scrollable wallet/category pickers, and a 4×3 tactile `Numpad` (`48px` tall keys: `bg-card border-border` for digits, `bg-muted` for `.`/`C`/backspace) anchored directly above the `48px` `Save` button.

## Do's and Don'ts

### Do:
- **Do** use Gluestack UI v5 components from `@/components/ui/*` and their built-in props (`space`, `size`, `bold`, `isTruncated`, `variant`, `isDisabled`).
- **Do** use semantic color tokens (`bg-primary`, `bg-card`, `bg-background`, `text-foreground`, `text-muted-foreground`, `text-destructive`, `text-info`, `border-border`) so light and dark modes stay synchronized.
- **Do** wrap all `InputIcon` elements inside `InputSlot` and all button text/icons inside `ButtonText`/`ButtonIcon`.
- **Do** apply `tabular-nums` to all monetary readouts and percentages.

### Don't:
- **Don't** import raw `View`, `Text`, `TextInput`, `Switch`, `Pressable`, or `Alert` from `react-native` in screen or feature code (only `SectionList` for virtualized grouped lists and `useColorScheme` in root layouts).
- **Don't** use raw Tailwind palette classes (`bg-emerald-*`, `bg-zinc-*`, `text-rose-*`, `gray-*`, `neutral-*`) or arbitrary pixel values (`p-[13px]`).
- **Don't** add drop shadows to cards or pills, use dark/heavy borders, apply gradients, or use colorful/rainbow icons.
- **Don't** nest `Card` inside `Card` or add class-qualified `:root.dark`/`:root.light` selectors to `src/global.css` (unsupported by `react-native-css` on native).
