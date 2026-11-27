# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

Single primary user tracking personal daily expenses, income, and wallet balances on their own phone.

## Product Purpose

Fino (Fino App) is an offline-first, zero-subscription personal expense and wallet tracker built for speed, clarity, and complete local data ownership. Success means answering *"Where did my money go today, and how much do I have left across my wallets?"* in seconds without paywalls, bank-syncing popups, or clutter.

## Positioning

Sub-3-second manual logging with 100% local SQLite storage and portable JSON backup/restore—no subscriptions, no accounts or cloud lock-in, and no automated bank/SMS scraping.

## Operating Context

- **Primary Device & Environment:** Personal Android phone (distributed via APK, with future iOS portability) used one-handed on the go for quick daily entries and end-of-day/monthly review.
- **Core Workflows:**
  - **Quick Log:** Immediate thumb-zone numpad entry defaulting to the most recently used wallet, 1-tap category grid, and instant save (`< 100ms`).
  - **Home Feed:** Today and monthly spend summary with net total balance (plus balance-masking toggle) and day-grouped chronological feed.
  - **Wallets:** Unlimited wallets (`cash`, `bank`, `card`, `ewallet`, `savings`) with real-time derived balances and an option to exclude wallets from the net total.
  - **Analytics:** Month-by-month category spend breakdown with progress bars and tap-to-filter transaction drilldown.
  - **Backup & Settings:** Single-currency configuration (with custom symbol and 0/2 decimal places), custom/archived categories, and full JSON export/restore for phone switching.

## Capabilities and Constraints

- **Offline-First & Local:** All financial data is stored locally in SQLite using integer minor units (e.g., cents/fils) to prevent floating-point rounding errors.
- **Single Currency (v1):** One user-configured currency symbol and decimal precision (`0` or `2`) across the app.
- **Soft Deletes & Integrity:** Categories and wallets support archiving so historical transaction totals never break.
- **Explicit Non-Goals (v1):** No automated bank/SMS scraping, no multi-user auth/login screens, and no stock/crypto/tax trackers.
- **Future Planned (Phase 2 Backlog):** Search and multi-criteria filters, CSV export, quick transaction templates, and biometric app lock.

## Brand Commitments

- **Name:** Fino (`fino-app`)
- **Voice:** Direct, calm, plain-language personal finance copy with zero engineering or database jargon.

## Evidence on Hand

- Product specification: [docs/product_requirements_document_prd.md](docs/product_requirements_document_prd.md)
- Architecture & tech stack: [docs/system_architecture_document.md](docs/system_architecture_document.md), [docs/tech_stack.md](docs/tech_stack.md)
- Implemented app routes and features under `src/app/` and `src/features/`

## Product Principles

1. **Sub-3-Second Logging:** Keep the Quick-Log numpad and primary `+` action in the lower thumb zone with minimal taps.
2. **Offline-First & Instant:** Zero loading spinners, zero network dependency, and instant local reads/writes.
3. **100% Data Ownership:** Portable JSON backup and restore so the user can move phones anytime without cloud lock-in.
4. **Unlimited Core Primitives:** Never cap wallets, custom categories, or transaction history.

## Accessibility & Inclusion

Standard mobile accessibility: high-contrast light and dark modes (following system preferences), clear interactive labels, balance-masking privacy toggle, and one-handed thumb-zone ergonomics.
