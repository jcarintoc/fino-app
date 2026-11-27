# System Architecture — Fino App

**Project Name:** Fino  
**Architecture Style:** Local-First, Feature-Based Modular Architecture  
**Target Platforms:** Android (Primary) & iOS (Cross-Platform Portable)

---

## 1. Architectural Overview

**Fino** is built on a **Local-First, Feature-Sliced Architecture**. Every screen reads from and writes directly to an embedded relational SQLite database on the device—eliminating network latency, authentication friction, external server dependencies, and heavy client-side state stores.

To keep the codebase intuitive as Fino grows while preventing tangled dependencies, the application separates **thin routing shells (`app/`)**, **vertical domain features (`src/features/`)**, and **core infrastructure (`src/db/`, `src/shared/`)**:

```text
+-------------------------------------------------------------------+
|                      THIN ROUTING SHELL (app/)                    |
|   Expo Router entry points only (reads route params, renders UI)  |
+---------------------------------+---------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                  VERTICAL FEATURE SLICES (src/features/)          |
|  +--------------+  +-----------+  +------------+  +------------+  |
|  | transactions |  |  wallets  |  | analytics  |  |   backup   |  |
|  | (UI, Hooks,  |  | (UI, Hooks|  | (UI, Hooks,|  | (Export &  |  |
|  |  API, Types) |  |  API)     |  |  API)      |  |  Restore)  |  |
|  +------+-------+  +-----+-----+  +-----+------+  +-----+------+  |
+---------|----------------|--------------|---------------|---------+
          |                |              |               |
          +----------------+--------------+---------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|               SHARED INFRASTRUCTURE (src/db & src/shared)         |
|  SQLite Client & Migrations | Typed Event Bus | Crypto UUID/Money |
+---------------------------------+---------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                      LOCAL PERSISTENCE LAYER                      |
|   SQLite Database (fino.db)          Native OS File System        |
|   (Accounts, Categories, Txns)       (JSON Backups / CSV Exports) |
+-------------------------------------------------------------------+
```

### Architectural Boundary Rules

1. **Thin Routes in `app/`:** Expo Router treats every file inside `app/` as a screen route. Route files must only parse URL parameters and render a top-level screen component imported from `src/features/`. Zero SQL queries or business logic belong in `app/`.
2. **Vertical Domain Isolation:** Each feature owns its UI components, reactive hooks, SQLite queries (`api/`), validation schemas, and TypeScript types.
3. **No Cross-Feature Internal Imports:** Features communicate indirectly through the SQLite database and the lightweight invalidation event bus—never by importing another feature's internal `api/` or `hooks/`.
4. **Promote Subfolders Only When Needed:** Core domains like `transactions/` use dedicated `api/`, `components/`, `hooks/`, `schemas/`, and `types/` folders, while small, focused features like `backup/` remain flat until they outgrow a couple of files.

---

## 2. Feature-Based Directory Structure

```text
fino-app/
├── app/                              # Thin Expo Router entry points only
│   ├── _layout.tsx                   # Root Layout (global.css, DB Init, Migrations, Theme)
│   ├── (tabs)/                       # Main Bottom Tab Navigator
│   │   ├── _layout.tsx               # Tab bar config + center '+' Quick-Log trigger
│   │   ├── index.tsx                 # Route -> renders <TransactionsFeedScreen/>
│   │   ├── analytics.tsx             # Route -> renders <AnalyticsScreen/>
│   │   ├── wallets.tsx               # Route -> renders <WalletsScreen/>
│   │   └── settings.tsx              # Route -> renders <SettingsScreen/>
│   ├── transaction/
│   │   ├── new.tsx                   # Modal Route -> renders <QuickLogScreen/>
│   │   └── [id].tsx                  # Modal Route -> renders <EditTransactionScreen/>
│   └── account/
│       └── [id].tsx                  # Modal Route -> renders <WalletFormScreen/>
│
├── src/
│   ├── db/                           # Shared SQLite Engine & Lifecycle
│   │   ├── client.ts                 # SQLite connection & WAL/FK pragmas
│   │   ├── schema.ts                 # Table definitions & performance indexes
│   │   ├── migrations.ts             # Versioned schema upgrades
│   │   └── seed.ts                   # Default categories & initial Cash wallet
│   │
│   ├── features/                     # Vertical Domain Slices
│   │   ├── transactions/             # Core daily expense/income/transfer logging
│   │   │   ├── api/
│   │   │   │   └── transactionRepo.ts
│   │   │   ├── components/
│   │   │   │   ├── Numpad.tsx
│   │   │   │   ├── TransactionRow.tsx
│   │   │   │   └── DailySummaryHeader.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useTransactions.ts
│   │   │   │   └── useTransactionMutations.ts
│   │   │   ├── schemas/
│   │   │   │   └── transactionSchema.ts
│   │   │   ├── screens/
│   │   │   │   ├── TransactionsFeedScreen.tsx
│   │   │   │   ├── QuickLogScreen.tsx
│   │   │   │   └── EditTransactionScreen.tsx
│   │   │   └── types/
│   │   │       └── transaction.types.ts
│   │   │
│   │   ├── wallets/                  # Unlimited accounts & derived balances
│   │   │   ├── api/
│   │   │   │   └── walletRepo.ts
│   │   │   ├── components/
│   │   │   │   ├── WalletCard.tsx
│   │   │   │   └── WalletPicker.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useWallets.ts
│   │   │   ├── screens/
│   │   │   │   ├── WalletsScreen.tsx
│   │   │   │   └── WalletFormScreen.tsx
│   │   │   └── types/
│   │   │       └── wallet.types.ts
│   │   │
│   │   ├── categories/               # Pre-seeded & custom spending categories
│   │   │   ├── api/
│   │   │   │   └── categoryRepo.ts
│   │   │   ├── components/
│   │   │   │   └── CategoryGrid.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useCategories.ts
│   │   │   └── types/
│   │   │       └── category.types.ts
│   │   │
│   │   ├── analytics/                # Monthly category breakdowns & filtering
│   │   │   ├── api/
│   │   │   │   └── analyticsRepo.ts
│   │   │   ├── components/
│   │   │   │   ├── CategoryProgressBar.tsx
│   │   │   │   └── MonthSwitcher.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useMonthlyAnalytics.ts
│   │   │   └── screens/
│   │   │       └── AnalyticsScreen.tsx
│   │   │
│   │   ├── backup/                   # Flat feature slice (JSON/CSV portability)
│   │   │   ├── backupService.ts      # JSON export & atomic SQLite restore
│   │   │   ├── csvService.ts         # Spreadsheet CSV generator
│   │   │   └── BackupControls.tsx    # Export/Import UI section
│   │   │
│   │   └── settings/                 # App preferences & configuration
│   │       ├── settingsRepo.ts
│   │       ├── useSettings.ts
│   │       └── SettingsScreen.tsx
│   │
│   └── shared/                       # Cross-Feature Primitives & Utilities
│       ├── components/
│       │   ├── Button.tsx
│       │   ├── Card.tsx
│       │   └── ScreenContainer.tsx
│       ├── constants/
│       │   └── iconMap.ts            # Maps DB icon keys -> @tabler/icons-react-native
│       ├── events/
│       │   └── dbEvents.ts           # Zero-bloat ~25-line typed pub/sub bus
│       └── utils/
│           ├── id.ts                 # Native UUID v4 helper via expo-crypto
│           ├── money.ts              # Integer minor units <-> display string
│           └── date.ts               # Month boundaries, "Today"/"Yesterday"
│
├── global.css                        # Tailwind CSS v4 + NativeWind v5 directives
├── app.json                          # Expo App Config (Name: "Fino", icons, splash)
├── package.json
└── tsconfig.json
```

---

## 3. Database Schema Design (SQLite)

Fino stores all financial data in a local SQLite database (`fino.db`) with `PRAGMA journal_mode = WAL;` (Write-Ahead Logging) and `PRAGMA foreign_keys = ON;` enabled at startup for speed and referential integrity.

### 3.1 Entity-Relationship Overview

- One **Account** (`accounts`) has many **Transactions** (as source `account_id` or transfer destination `to_account_id`).
- One **Category** (`categories`) has many **Transactions** (for `expense` and `income` types; `NULL` for `transfer` types).

### 3.2 Table Definitions

#### 1. `accounts` (Wallets)

Stores unlimited user wallets (Cash, Debit Card, Credit Card, E-Wallet, Savings).

| Column                  | Type      | Constraints          | Description                                            |
| :---------------------- | :-------- | :------------------- | :----------------------------------------------------- |
| `id`                    | `TEXT`    | `PRIMARY KEY`        | UUID v4 string generated via `expo-crypto`             |
| `name`                  | `TEXT`    | `NOT NULL`           | Display name (e.g., _"Cash"_, _"Main Debit"_)          |
| `type`                  | `TEXT`    | `NOT NULL`           | `'cash' \| 'bank' \| 'card' \| 'ewallet' \| 'savings'` |
| `initial_balance_minor` | `INTEGER` | `NOT NULL DEFAULT 0` | Starting balance in cents/fils                         |
| `icon`                  | `TEXT`    | `NOT NULL`           | Tabler icon identifier (mapped via `iconMap.ts`)       |
| `color`                 | `TEXT`    | `NOT NULL`           | Hex color code (e.g., `'#10B981'`)                     |
| `include_in_total`      | `INTEGER` | `NOT NULL DEFAULT 1` | `1` = include in net balance, `0` = exclude            |
| `is_archived`           | `INTEGER` | `NOT NULL DEFAULT 0` | `1` = hidden from quick-log dropdowns                  |
| `created_at`            | `TEXT`    | `NOT NULL`           | ISO-8601 UTC timestamp                                 |
| `updated_at`            | `TEXT`    | `NOT NULL`           | ISO-8601 UTC timestamp                                 |

#### 2. `categories`

Stores pre-seeded and user-created spending/income categories.

| Column        | Type      | Constraints          | Description                                      |
| :------------ | :-------- | :------------------- | :----------------------------------------------- |
| `id`          | `TEXT`    | `PRIMARY KEY`        | UUID v4 string generated via `expo-crypto`       |
| `name`        | `TEXT`    | `NOT NULL`           | Category label (e.g., _"Food & Dining"_)         |
| `type`        | `TEXT`    | `NOT NULL`           | `'expense' \| 'income'`                          |
| `icon`        | `TEXT`    | `NOT NULL`           | Tabler icon identifier (mapped via `iconMap.ts`) |
| `color`       | `TEXT`    | `NOT NULL`           | Hex color code                                   |
| `sort_order`  | `INTEGER` | `NOT NULL DEFAULT 0` | Custom grid ordering                             |
| `is_archived` | `INTEGER` | `NOT NULL DEFAULT 0` | Soft-delete flag to preserve past history        |
| `created_at`  | `TEXT`    | `NOT NULL`           | ISO-8601 UTC timestamp                           |

#### 3. `transactions`

Stores every expense, income, and wallet-to-wallet transfer.

| Column          | Type      | Constraints                        | Description                                            |
| :-------------- | :-------- | :--------------------------------- | :----------------------------------------------------- |
| `id`            | `TEXT`    | `PRIMARY KEY`                      | UUID v4 string generated via `expo-crypto`             |
| `type`          | `TEXT`    | `NOT NULL`                         | `'expense' \| 'income' \| 'transfer'`                  |
| `amount_minor`  | `INTEGER` | `NOT NULL CHECK(amount_minor > 0)` | Positive integer in minor units                        |
| `account_id`    | `TEXT`    | `NOT NULL REFERENCES accounts(id)` | Source account (or target for income)                  |
| `to_account_id` | `TEXT`    | `NULL REFERENCES accounts(id)`     | Destination account (`transfer` only)                  |
| `category_id`   | `TEXT`    | `NULL REFERENCES categories(id)`   | Required for `expense`/`income`; `NULL` for `transfer` |
| `note`          | `TEXT`    | `NULL`                             | Optional short description                             |
| `transacted_at` | `TEXT`    | `NOT NULL`                         | ISO-8601 timestamp of actual spending                  |
| `created_at`    | `TEXT`    | `NOT NULL`                         | Record creation timestamp                              |
| `updated_at`    | `TEXT`    | `NOT NULL`                         | Record last-modified timestamp                         |

#### 4. `app_settings`

Simple key-value configuration table so user preferences are also preserved in backups.

| Column  | Type   | Constraints   | Description                                                                         |
| :------ | :----- | :------------ | :---------------------------------------------------------------------------------- |
| `key`   | `TEXT` | `PRIMARY KEY` | Setting key (e.g., `'currency_symbol'`, `'currency_decimals'`, `'last_account_id'`) |
| `value` | `TEXT` | `NOT NULL`    | Stringified setting value                                                           |

### 3.3 Performance Indexes

To keep monthly filtering and balance aggregations instantaneous even after years of daily entries:

- `CREATE INDEX idx_txn_transacted_at ON transactions(transacted_at DESC);`
- `CREATE INDEX idx_txn_account_id ON transactions(account_id);`
- `CREATE INDEX idx_txn_to_account_id ON transactions(to_account_id);`
- `CREATE INDEX idx_txn_category_id ON transactions(category_id);`

---

## 4. Core Architectural Decisions

### 4.1 Derived Balances vs. Stored Balances

Fino **calculates wallet balances dynamically** inside `src/features/wallets/api/walletRepo.ts` via SQL aggregation rather than storing a mutable `current_balance` column on `accounts`:

$$\text{Current Balance} = \text{Initial Balance} + \sum \text{Income} - \sum \text{Expense} + \sum \text{Transfers In} - \sum \text{Transfers Out}$$

- **Why this matters:** Editing an older expense, modifying a transfer destination, or deleting a duplicate entry never causes balance-drift bugs. On a personal SQLite ledger (under 100,000 rows), computing all wallet balances takes less than 2ms.

### 4.2 Integer Minor Units for Money

All monetary values are stored as integers (`amount_minor`):

- `$14.75` $\rightarrow$ stored as `1475` (`decimals = 2`)
- `¥1,500` $\rightarrow$ stored as `1500` (`decimals = 0`)
- Formatting to human-readable strings happens strictly inside `src/shared/utils/money.ts` right before rendering.

### 4.3 Zero State-Management Bloat (SQLite + `dbEvents`)

Fino deliberately omits external global state libraries (Redux, Zustand, MobX, or client-side query caches):

- **Single Source of Truth:** Local SQLite queries execute in sub-millisecond time, making in-memory entity stores redundant and eliminating stale-cache synchronization bugs.
- **Lightweight Pub/Sub Bus (`src/shared/events/dbEvents.ts`):** When a repository writes to SQLite (e.g., `transactionRepo.create(...)`), it emits a typed domain event (`dbEvents.emit('transactions')`). Active hooks in independent feature slices (`useTransactions`, `useWallets`, `useMonthlyAnalytics`) subscribe to relevant topics and re-run their SQL queries automatically.

### 4.4 Native UUID v4 Keys (`expo-crypto`)

All primary keys are generated via `Crypto.randomUUID()` from `expo-crypto` (`src/shared/utils/id.ts`):

- **Why this matters:** Guarantees globally unique, collision-free primary keys when exporting and restoring JSON backups across devices without relying on auto-increment sequences or third-party `uuid` / `react-native-get-random-values` polyfills.

---

## 5. Navigation & Screen Flow

Fino uses a clean **4-Tab Layout** paired with a **Center Quick-Log Action**:

```text
                        +-----------------------+
                        |   QuickLogScreen      |
                        |  (Numpad + Category)  |
                        +-----------+-----------+
                                    ^
                                    | (Tap '+' FAB)
+-----------------------------------+-----------------------------------+
|  [ Home ]           [ Analytics ]           [ Wallets ]   [ Settings ]|
|  - Today/Month      - Month Picker          - Net Total    - Currency |
|    Summary          - Category Bars         - Wallet List  - Categories|
|  - Daily Feed       - Filtered Txns         - Add Wallet   - Backup   |
+-----------------------------------------------------------------------+
```

- **Fastest Path Optimization:** Tapping `+` opens `app/transaction/new.tsx` ($\rightarrow$ `QuickLogScreen`) with `Expense` pre-selected, the most recently used wallet pre-selected, and the numeric keypad ready—completing a full log in **3–4 taps**.

---

## 6. Backup, Restore & Phone Migration Engine

To guarantee painless migration from your current Android device to a future Android or iPhone, `src/features/backup/backupService.ts` uses a self-contained, versioned JSON format.

### 6.1 Backup File Format (`fino-backup-YYYY-MM-DD.json`)

```json
{
  "app": "Fino",
  "schemaVersion": 1,
  "exportedAt": "2026-11-27T11:00:00.000Z",
  "data": {
    "settings": [
      { "key": "currency_symbol", "value": "$" },
      { "key": "currency_decimals", "value": "2" }
    ],
    "accounts": [ ... ],
    "categories": [ ... ],
    "transactions": [ ... ]
  }
}
```

### 6.2 Safe Atomic Restore Flow

1. **Pick File:** User selects a `.json` file via the native OS document picker.
2. **Schema & Integrity Validation:** Verify `app === "Fino"`, check `schemaVersion`, and ensure every `account_id` and `category_id` referenced in `transactions` exists in the backup payload.
3. **User Confirmation:** Display a summary preview (_"Restore 4 wallets, 12 categories, and 438 transactions? This will replace current device data."_) before touching local data.
4. **Atomic SQLite Transaction:** Execute `DELETE` and bulk `INSERT` statements inside a single `db.withTransactionAsync(...)` block. If any step fails, SQLite automatically rolls back so existing data is never corrupted.
5. **Global Refresh:** Emit `dbEvents.emit('all')` so every feature slice immediately renders the restored data.

---

## 7. Security & Reliability Guardrails

- **Versioned Migrations (`src/db/migrations.ts`):** On app boot (`app/_layout.tsx`), Fino checks `PRAGMA user_version` and executes sequential schema migrations before mounting any screens, ensuring future updates never wipe historical data.
- **Transfer Integrity:** `transactionSchema.ts` and `transactionRepo.ts` prevent saving transfers where `account_id === to_account_id` or where `amount_minor <= 0`.
- **First-Run Seeding (`src/db/seed.ts`):** If `accounts` and `categories` are empty on initial launch, Fino automatically creates a default _"Cash"_ wallet and starter categories so the app is usable immediately.
