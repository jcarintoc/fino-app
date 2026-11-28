# Project Logs

Persistent agent and project memory linked from `[[BRAIN]]`.

## Format

```markdown
### YYYY-MM-DD — <Short Title>
- **asked:** <what was requested>
- **decided:** <key approach or tradeoff>
- **shipped:** <what was delivered>
```

## Entries

### Initial Setup
- **asked:** Initialize project AI configuration and knowledge files
- **decided:** Link `PROJECT-LOGS.md` and `ROADMAP.md` via `BRAIN.md` from `AGENTS.md`
- **shipped:** Base rules, workflows, and project knowledge path

### 2026-11-27 — Phase 1 Foundation, SQLite & Navigation Shell
- **asked:** Implement Milestones 1 and 2 of the Phase 1 MVP plan
- **decided:** Configured NativeWind v5 (`lightningcss@1.30.1` override, `metro.config.js`, `postcss.config.mjs`, `src/global.css`), built zero-bloat `src/shared/` primitives (`dbEvents`, `money`, `date`, `id`, `iconMap`), `src/db/` SQLite schema/migrations/seed, and thin Expo Router 4-tab + modal shells in `src/app/`
- **shipped:** Verified foundation with `npx tsc --noEmit` passing with zero errors; updated [phase-1-mvp-plan.md](docs/ignored-files/specs/phase-1-mvp-plan.md)

### 2026-11-27 — Phase 1 Milestone 3 (Settings, Wallets & Categories)
- **asked:** Implement Milestone 3 of the Phase 1 MVP plan
- **decided:** Built `settings` (currency symbol, decimals, balance masking), `categories` (`CategoryGrid`, `CategoryManager` for custom creation & archiving), and `wallets` (`walletRepo` with SQL derived balances, `WalletsScreen`, `WalletFormScreen`, `WalletPicker`), plus shared `useCurrencySettings` hook to preserve vertical slice isolation
- **shipped:** Wired `wallets`, `settings`, and `account/[id]` routes; `npx tsc --noEmit` passed with 0 errors

### 2026-11-27 — Phase 1 Milestone 4 (Quick-Log & Home Feed)
- **asked:** Implement Milestone 4 of the Phase 1 MVP plan
- **decided:** Built `transactions` (`transactionSchema`, `transactionRepo` with summary totals & `last_account_id` persistence, `useTransactions`, shared `TransactionForm` + thumb-zone `Numpad`, `QuickLogScreen`, `EditTransactionScreen`, `DailySummaryHeader`, `TransactionRow`, `TransactionsFeedScreen`) plus self-contained `CategoryGrid` and `WalletPicker`
- **shipped:** Wired `(tabs)/index`, `transaction/new`, and `transaction/[id]` routes; `npx tsc --noEmit` passed with 0 errors

### 2026-11-27 — Phase 1 Milestone 5 (Monthly Analytics & JSON Backup)
- **asked:** Implement Milestone 5 to complete the Phase 1 MVP
- **decided:** Built `analytics` (`analyticsRepo`, `useMonthlyAnalytics`, `MonthSwitcher`, `CategoryProgressBar`, `AnalyticsScreen`) and `backup` (`backupService` using SDK 58 `File`/`Paths`, `expo-sharing`, `expo-document-picker`, Zod integrity validation, and atomic `withTransactionAsync` restore + `BackupControls`)
- **shipped:** Wired `(tabs)/analytics` and `SettingsScreen`; `npx tsc --noEmit` passed with 0 errors; Phase 1 MVP complete

### 2026-11-27 — Gluestack UI v5 Screen-by-Screen Migration
- **asked:** Replace custom-built UI primitives across the app with Gluestack UI v5 components screen by screen
- **decided:** Installed Gluestack UI v5 (`nativewind@5.0.0-rc.0`, `react-native-css@3.1.0-rc.0`) with `babel.config.js` `react-native-web` exclusion and `metro.config.js` `.wasm` asset support; updated `src/global.css` `--primary` to emerald semantic tokens; kept `@tabler/icons-react-native` via Gluestack `Icon`/`ButtonIcon`/`InputIcon`; replaced `Alert.alert` dialogs with Gluestack `AlertDialog`
- **shipped:** Migrated root shell, Home feed, Quick-Log modal, Wallets & Wallet Form, Analytics, and Settings/Categories/Backup across Phases 0–6; removed `shared/components/Button.tsx`, `Card.tsx`, and unused Expo template files; verified `npx tsc --noEmit` and Android + Web exports

### 2026-11-27 — Monochrome `@theme inline` & Google Sans UI Refactor
- **asked:** Refactor UI styles from hardcoded emerald/hex colors and gradients to shadcn-style `@theme inline` NativeWind semantic tokens using black & white, with Google Sans typography
- **decided:** Defined monochrome light/dark tokens in `src/global.css` (`@layer theme` + `@theme inline`), mapped `.font-normal`/`.font-medium`/`.font-semibold`/`.font-bold` to `@expo-google-fonts/google-sans` faces, replaced `RNSwitch` with a semantic-token `Switch`, removed SVG gradient from `DailySummaryHeader`, and removed unused color swatch pickers while preserving `DEFAULT_ENTITY_COLOR` for SQLite compatibility
- **shipped:** Refactored `src/global.css`, `src/components/ui/*`, `(tabs)/_layout.tsx`, `DailySummaryHeader`, `TransactionRow`, `TransactionsFeedScreen`, `SettingsScreen`, `WalletFormScreen`, `CategoryManager`, and `iconMap.ts`; deleted unused `src/constants/theme.ts` and `src/hooks/use-*` template files; updated `DESIGN.md`

### 2026-11-28 — Phase 2.1 (Adjustable Date & Time on Entries)
- **asked:** Plan Phase 2 Quality of Life features and execute Phase 2.1 using the native OS date dialog
- **decided:** Added `applyDatePreset`, `mergeDatePart`, `mergeTimePart`, and `getOffsetDateKey` in `src/shared/utils/date.ts`; wired `Today`/`Yesterday` quick pills and `@expo/ui/community/datetime-picker` native date/time dialogs into `TransactionForm.tsx`
- **shipped:** Saved [phase-2-qol-plan.md](docs/ignored-files/specs/phase-2-qol-plan.md), verified `npx expo lint` (0 errors) and `npx tsc --noEmit` (0 errors)

### 2026-11-28 — Phase 2.2 (Search & Multi-Criteria Filtering)
- **asked:** Implement Phase 2.2 of the Phase 2 Quality of Life plan
- **decided:** Added `TransactionFilters` and parameterized `listFiltered` SQL query in `transactionRepo.ts`, updated `useTransactions` to return `filteredItems`, created `CategoryFilterPicker.tsx` and `TransactionFilterBar.tsx`, and wired search toggle + filtered empty state into `TransactionsFeedScreen.tsx`
- **shipped:** Verified `npx expo lint` (0 errors) and `npx tsc --noEmit` (0 errors); updated [phase-2-qol-plan.md](docs/ignored-files/specs/phase-2-qol-plan.md) and [ROADMAP.md](ROADMAP.md)

### 2026-11-28 — Phase 2.3 (CSV Spreadsheet Export)
- **asked:** Implement Phase 2.3 of the Phase 2 Quality of Life plan
- **decided:** Built RFC 4180 `csvService.ts` using Expo SDK 58 `File`/`Paths` and `expo-sharing`, added `Export CSV` row to `BackupControls.tsx` and filtered `CSV` export pill to `TransactionsFeedScreen.tsx`
- **shipped:** Verified `npx expo lint` (0 errors) and `npx tsc --noEmit` (0 errors); updated [phase-2-qol-plan.md](docs/ignored-files/specs/phase-2-qol-plan.md) and [ROADMAP.md](ROADMAP.md)

### 2026-11-28 — Phase 2.4 (Quick Templates)
- **asked:** Implement Phase 2.4 of the Phase 2 Quality of Life plan
- **decided:** Added SQLite v4 migration for `transaction_templates`, `'templates'` topic in `dbEvents.ts`, `templateRepo.ts`, `TemplateBar.tsx` (1-tap pre-fill + long-press remove dialog), `"Save as quick template"` switch in `TransactionForm.tsx`, and optional `templates` export/restore in `backupService.ts`
- **shipped:** Verified `npx expo lint` (0 errors) and `npx tsc --noEmit` (0 errors); updated [phase-2-qol-plan.md](docs/ignored-files/specs/phase-2-qol-plan.md) and [ROADMAP.md](ROADMAP.md)

### 2026-11-28 — Phase 2.5 (Biometric App Lock)
- **asked:** Implement Phase 2.5 of the Phase 2 Quality of Life plan
- **decided:** Installed `expo-local-authentication`, added `biometricLock` to `useSettings.ts`, added **App Lock** toggle under **Security** in `SettingsScreen.tsx`, and created `BiometricGate.tsx` wrapping `RootLayout` to lock on launch and background-to-active resume
- **shipped:** Verified `npx expo lint` (0 errors) and `npx tsc --noEmit` (0 errors); Phase 2 Quality of Life complete
