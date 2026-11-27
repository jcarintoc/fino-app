# Technology Stack — Fino App

**Project Name:** Fino (`fino-app`)  
**Stack Profile:** Local-First, Anti-Bloat Cross-Platform Mobile  
**Target Platforms:** Android (Primary via `.apk`), iOS (Future Portability)

---

## 1. Core Stack & Architectural Mapping

| Layer                    | Technology / Library                                             | Role in `fino-app` Architecture                                                                                                                               |
| :----------------------- | :--------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Runtime & Framework**  | **Expo & React Native**                                          | Cross-platform Android/iOS runtime with cloud `.apk` builds via EAS—no Android Studio or Xcode required on Day 1.                                             |
| **Navigation**           | **Expo Router**                                                  | Powers the thin route shells in `app/` (`(tabs)/`, `transaction/new.tsx`, `account/[id].tsx`).                                                                |
| **Language**             | **TypeScript (Strict)**                                          | End-to-end type safety across `src/features/*/types/`, repositories, and backup payloads.                                                                     |
| **Styling**              | **NativeWind v5 (RC) + Tailwind CSS v4**                         | Utility-first styling (`className`) with CSS variables (`global.css`) and automatic Dark/Light mode.                                                          |
| **Icons**                | **Tabler Icons (`@tabler/icons-react-native`)**                  | Crisp 24px stroke icons for tabs, wallets, and category grids via a static `iconMap.ts` registry.                                                             |
| **Local Database**       | **`expo-sqlite`**                                                | Embedded relational SQLite engine (`fino.db`) with WAL mode, foreign keys, `PRAGMA user_version` migrations, and fast `SUM`/`GROUP BY` queries.               |
| **UUID v4 Keys**         | **`expo-crypto`**                                                | Generates native cryptographically secure UUID v4 strings (`Crypto.randomUUID()`) with zero third-party `uuid` or `getRandomValues` polyfills.                |
| **State & Reactivity**   | **Zero External State Libraries (`dbEvents.ts`)**                | No Redux, Zustand, or TanStack Query. SQLite is the single source of truth, paired with a ~25-line typed pub/sub event bus (`src/shared/events/dbEvents.ts`). |
| **Validation**           | **Zod**                                                          | Validates quick-log inputs (`transactionSchema.ts`) and verifies imported `.json` backup integrity before touching SQLite.                                    |
| **Portability & Export** | **`expo-file-system` + `expo-sharing` + `expo-document-picker`** | Powers `backupService.ts` (JSON backup/restore) and `csvService.ts` (spreadsheet export) via the native OS share sheet.                                       |

---

## 2. Project Initialization & Installation

### Step 1: Scaffold the Project

```bash
npx create-expo-app@latest fino-app
cd fino-app
```

### Step 2: Install Expo Native Modules

```bash
npx expo install expo-sqlite expo-crypto expo-file-system expo-sharing expo-document-picker expo-system-ui react-native-svg react-native-reanimated react-native-worklets react-native-safe-area-context
```

> **Note:** `react-native-svg` is a required peer dependency for `@tabler/icons-react-native`. `expo-crypto` is included natively in Expo Go and EAS builds with zero extra native configuration.

### Step 3: Install NativeWind v5 & Tailwind CSS v4

Install the pinned NativeWind v5 release-candidate pair and `lightningcss` version to prevent Metro bundler deserialization errors:

```bash
npm install --save-exact nativewind@5.0.0-rc.0 react-native-css@3.1.0-rc.0
npm install --save-dev --save-exact tailwindcss@4.1.12 @tailwindcss/postcss@4.1.12 postcss lightningcss@1.30.1
```

### Step 4: Install Tabler Icons & Zod

```bash
npm install @tabler/icons-react-native zod
```

---

## 3. NativeWind v5 & Theme Configuration

### 1. Pin `lightningcss` in `package.json`

Add an `overrides` block to `package.json`:

```json
{
  "overrides": {
    "lightningcss": "1.30.1"
  }
}
```

### 2. Create `postcss.config.mjs`

```javascript
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
```

### 3. Create `global.css` in Project Root

Keep utilities unlayered so they override React Native defaults cleanly:

```css
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@import "tailwindcss/utilities.css";
@import "nativewind/theme";
```

### 4. Configure `metro.config.js`

Generate the default Metro config (`npx expo customize metro.config.js`) and wrap it with `withNativewind`:

```javascript
const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

module.exports = withNativewind(config);
```

### 5. Add TypeScript Declarations (`nativewind-env.d.ts`)

Create `nativewind-env.d.ts` in the project root:

```typescript
/// <reference types="react-native-css/types" />
```

### 6. Import `global.css` in `app/_layout.tsx`

```tsx
import "../global.css";
import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack false headerShown: screenOptions="{{" }}/>;
}
```

### 7. Enable Automatic Dark/Light Mode in `app.json`

```json
{
  "expo": {
    "name": "Fino",
    "slug": "fino-app",
    "userInterfaceStyle": "automatic"
  }
}
```

---

## 4. Core Anti-Bloat Primitives

### 4.1 Native UUID v4 Generator (`src/shared/utils/id.ts`)

Uses `expo-crypto` directly so primary keys work identically across Android, iOS, and Web without polyfills:

```typescript
import * as Crypto from "expo-crypto";

export function generateId(): string {
  return Crypto.randomUUID();
}
```

### 4.2 Zero-Bloat Reactive Event Bus (`src/shared/events/dbEvents.ts`)

Replaces Redux/Zustand by notifying feature hooks whenever SQLite tables change:

```typescript
export type DbTopic =
  | "transactions"
  | "accounts"
  | "categories"
  | "settings"
  | "all";
type Listener = () => void;

const listeners = new Map<DbTopic, Set<Listener>>();

export const dbEvents = {
  subscribe(topic: DbTopic, listener: Listener): () => void {
    if (!listeners.has(topic)) listeners.set(topic, new Set());
    listeners.get(topic)!.add(listener);

    return () => {
      listeners.get(topic)?.delete(listener);
    };
  },

  emit(topic: DbTopic): void {
    listeners.get(topic)?.forEach((fn) => fn());
    if (topic !== "all") {
      listeners.get("all")?.forEach((fn) => fn());
    }
  },
};
```

---

## 5. Development & Build Workflows

### Daily Local Development

1. Install **Expo Go** on your Android device.
2. Start the Metro bundler:
   ```bash
   npx expo start --clear
   ```
3. Scan the QR code over Wi-Fi for instant hot reload.

### Standalone Android `.apk` Build (No Play Store Account Required)

1. Install EAS CLI and log in to a free Expo account:
   ```bash
   npm install -g eas-cli
   eas login
   eas build:configure
   ```
2. Configure `eas.json` to output an installable `.apk`:
   ```json
   {
     "build": {
       "preview": {
         "android": {
           "buildType": "apk"
         }
       }
     }
   }
   ```
3. Trigger the cloud build and install the generated `.apk` on your phone:
   ```bash
   eas build --platform android --profile preview
   ```

### Future iOS Migration Path

- **Free Local Build (Mac + Xcode):** Run `npx expo run:ios` via USB to install directly onto an iPhone (requires re-signing every 7 days on a free Apple ID).
- **Permanent Build ($99/yr Apple Developer Account):** Run `eas build --platform ios`.
- **Data Transfer:** Export `fino-backup-YYYY-MM-DD.json` from Android, save to Google Drive/iCloud, and import it into Fino on iOS.
