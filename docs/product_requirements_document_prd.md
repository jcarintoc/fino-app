# Product Requirements Document (PRD)

**Project Name:** Fino (Fino App)  
**Document Status:** v1.1  
**Target Platform:** Android (Primary via APK), iOS (Future Portability)  
**Target User:** Single User (Personal Use Only)

---

## 1. Problem Statement & Vision

### The Problem
Most budget tracking apps on the Google Play Store suffer from three major friction points:
1. **Paywalls & Artificial Limits:** Basic features like adding more than 2–3 accounts/wallets or exporting your own data are locked behind monthly subscriptions.
2. **Feature Bloat:** Overwhelming dashboards, bank-syncing popups, credit score ads, and complex investment trackers slow down the app and clutter the experience.
3. **Slow Logging Flow:** Recording a simple coffee purchase takes 5–7 taps, causing users to abandon daily tracking.

### The Vision
Build **Fino**, a lightweight, zero-subscription, offline-first mobile application designed strictly for **speed, clarity, and complete data ownership**. Fino answers one daily question effortlessly: *"Where did my money go today, and how much do I have left across my wallets?"*

---

## 2. Product Principles & Non-Goals

### Core Principles
* **Sub-3-Second Logging:** Opening Fino and logging an expense must take minimal taps with an immediate numeric keypad.
* **Offline-First & Instant:** Zero loading spinners, zero internet requirement, and instant local database reads/writes.
* **100% Data Ownership:** All financial data lives locally on the device in an open, portable format that can be backed up and restored when switching phones (Android to Android or Android to iPhone).
* **Unlimited Everything:** Unlimited wallets/accounts, unlimited custom categories, and unlimited transaction history.

### Non-Goals (Out of Scope for v1)
* **No Automated Bank/SMS Scraping:** Manual entry builds spending awareness and avoids fragile regional bank APIs or permission headaches.
* **No Multi-User / Auth System:** No login screens, passwords, or cloud user management required for MVP.
* **No Complex Financial Instruments:** No stock portfolios, crypto trackers, or tax calculators.

---

## 3. Core Functional Requirements

### 3.1 Wallet & Account Management
Users need to track money across multiple physical and digital places without artificial limits.
* **Create/Edit/Archive Accounts:** Support unlimited accounts (e.g., *Cash*, *Main Debit*, *Credit Card*, *E-Wallet*, *Savings*).
* **Account Attributes:** Name, account type, starting balance, icon/color, and an option to exclude from "Total Net Balance" (e.g., for emergency savings).
* **Real-Time Balance Calculation:** Each wallet's current balance automatically updates based on starting balance, income, expenses, and transfers.

### 3.2 Fast Transaction Logging (Core Loop)
The primary screen must prioritize logging transactions with zero friction.
* **Transaction Types:**
  * **Expense:** Deducts from a selected account and assigns an expense category.
  * **Income:** Adds to a selected account and assigns an income category.
  * **Transfer:** Moves money between two accounts (e.g., ATM Withdrawal: *Debit* $\rightarrow$ *Cash*) without inflating monthly spending totals.
* **Transaction Fields:**
  * **Amount:** Required. Entered via a clean, built-in calculator/numpad.
  * **Account:** Required (defaults to the most recently used account).
  * **Category:** Required for Expense/Income (1-tap grid selection).
  * **Date & Time:** Defaults to `Now`, easily adjustable for past entries.
  * **Note:** Optional short text memo (e.g., *"Lunch with team"*).
* **Edit & Delete:** Tapping any transaction allows quick editing or deletion, automatically recalculating affected wallet balances.

### 3.3 Category Management
* **Pre-Seeded Defaults:** Ship with sensible day-to-day defaults (e.g., *Food & Dining, Groceries, Transport, Bills & Utilities, Shopping, Health, Entertainment, Salary, Freelance*).
* **Custom Categories:** Ability to add, rename, reorder, or archive custom categories with custom icons and colors.

### 3.4 Daily & Monthly Overview (Analytics)
Keep visual reporting clean, scannable, and focused on actionable numbers rather than complex charts.
* **Home Summary Header:**
  * Total spent **Today** and **This Month**.
  * Current **Total Balance** across active wallets (with a toggle to hide/show sensitive balances).
* **Chronological Transaction Feed:** Grouped by day (*Today*, *Yesterday*, *Nov 25*), showing category icon, note, wallet badge, and amount.
* **Monthly Category Breakdown:**
  * Navigate month-by-month (`< Prev | Nov 2026 | Next >`).
  * Horizontal progress bars showing total spent per category and percentage of total monthly spend.
  * Tapping a category filters the transactions for that category in the selected month.
* **Search & Filter:** Search transactions by note text, filter by wallet, or filter by transaction type.

### 3.5 Data Portability & Backup (Phone-Switch Ready)
Essential for migrating Fino data to a new Android device or an iPhone in the future.
* **Full JSON Backup & Restore:**
  * **Export:** Generate a structured `.json` file containing all accounts, categories, and transactions, and open the native OS Share sheet (save to Google Drive, iCloud, Files, or send via email/messaging).
  * **Import / Restore:** Pick a backup `.json` file from device storage to restore data cleanly (with a warning/confirmation before overwriting existing local data).
* **CSV Export:** Export filtered or all-time transactions to `.csv` for viewing in Excel or Google Sheets.

---

## 4. Conceptual Data Rules

* **Currency Precision:** All monetary amounts must be stored internally as integers in **minor units** (e.g., cents/fils, where `$12.50` is stored as `1250`) to eliminate floating-point rounding bugs during sums and transfers.
* **Single Currency (v1):** Fino will operate in one primary user-configured currency symbol (e.g., `$`, `AED`, `PHP`, `EUR`) for v1 to keep balance aggregation fast and bug-free.
* **Soft Deletes / Integrity:** Deleting a category that has existing transactions should archive the category or reassign those transactions so historical totals never break.

---

## 5. Non-Functional Requirements

* **Performance:** Cold app launch under $1.5\text{s}$; transaction save under $100\text{ms}$.
* **Usability:** One-handed friendly layout—primary `+` action button and numpad placed in the lower thumb zone.
* **Visual Theme:** Clean, high-contrast minimalist UI supporting both **Dark Mode** and **Light Mode** (respecting system preferences).

---

## 6. Release Roadmap

### Phase 1: MVP (Daily Usable Core)
* Unlimited Wallets (create, view balances).
* Fast Expense, Income, and Transfer logging.
* Pre-seeded + custom Categories.
* Home feed (Today/Monthly spend + daily transaction list).
* Monthly category breakdown bars.
* JSON Backup Export & Restore.

### Phase 2: Quality of Life
* Search and multi-criteria filtering (by wallet, category, date range).
* CSV export for spreadsheets.
* Quick templates / pinned frequent transactions (e.g., 1-tap *"Morning Coffee"*).
* Biometric app lock (Fingerprint / FaceID) for privacy.

### Phase 3: Cross-Platform & Future Expansion
* iOS build configuration and testing when switching to iPhone.
* Optional budget caps/alerts per category.
* Optional encrypted cloud sync if multi-device live sync is ever desired.