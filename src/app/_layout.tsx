import '../global.css';

import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import * as QuickActions from 'expo-quick-actions';
import { useQuickActionRouting } from 'expo-quick-actions/router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Appearance, AppState, Platform, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Box } from '@/components/ui/box';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { Text } from '@/components/ui/text';
import { getDb } from '@/db/client';
import { initializeDatabase } from '@/db/migrations';
import { recurringRepo } from '@/features/transactions/api/recurringRepo';
import { BiometricGate } from '@/shared/components/BiometricGate';
import {
  getNotifications,
  syncDailyReminderIfNeeded,
  syncRecurringNotifications,
} from '@/shared/utils/reminders';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useQuickActionRouting();
  const colorScheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts([
    {
      fontFamily: 'Google Sans',
      fontDefinitions: [
        { path: require('../../assets/fonts/GoogleSans-Regular.ttf'), weight: 400, style: 'normal' },
        { path: require('../../assets/fonts/GoogleSans-Italic.ttf'), weight: 400, style: 'italic' },
        { path: require('../../assets/fonts/GoogleSans-Medium.ttf'), weight: 500, style: 'normal' },
        { path: require('../../assets/fonts/GoogleSans-MediumItalic.ttf'), weight: 500, style: 'italic' },
        { path: require('../../assets/fonts/GoogleSans-SemiBold.ttf'), weight: 600, style: 'normal' },
        { path: require('../../assets/fonts/GoogleSans-SemiBoldItalic.ttf'), weight: 600, style: 'italic' },
        { path: require('../../assets/fonts/GoogleSans-Bold.ttf'), weight: 700, style: 'normal' },
        { path: require('../../assets/fonts/GoogleSans-BoldItalic.ttf'), weight: 700, style: 'italic' },
      ],
    },
  ]);
  const [dbReady, setDbReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        await initializeDatabase();
        await recurringRepo.runDue();
        const db = await getDb();
        const settingRows = await db.getAllAsync<{ key: string; value: string }>(
          "SELECT key, value FROM app_settings WHERE key IN ('theme_mode', 'daily_reminder', 'daily_reminder_time');",
        );
        const map = new Map(settingRows.map((r) => [r.key, r.value]));
        const theme = map.get('theme_mode');
        if (theme === 'light' || theme === 'dark') {
          Appearance.setColorScheme(theme);
        }
        void syncDailyReminderIfNeeded(
          map.get('daily_reminder') === '1',
          map.get('daily_reminder_time') || '21:00',
        );
        void recurringRepo.list().then(syncRecurringNotifications);
        setDbReady(true);
      } catch (err) {
        setInitError(err instanceof Error ? err.message : 'Unable to start local storage.');
      }
    })();
  }, []);

  useEffect(() => {
    if (fontError && __DEV__) {
      console.warn('[fonts] Failed to load custom fonts:', fontError);
    }
    if ((dbReady || initError) && (fontsLoaded || fontError)) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [dbReady, initError, fontsLoaded, fontError]);

  useEffect(() => {
    void QuickActions.isSupported().then((supported) => {
      if (!supported) return;
      void QuickActions.setItems([
        {
          id: 'expense',
          title: 'Add expense',
          icon: Platform.OS === 'ios' ? 'symbol:minus.circle' : undefined,
          params: { href: '/transaction/new?type=expense' },
        },
        {
          id: 'income',
          title: 'Add income',
          icon: Platform.OS === 'ios' ? 'symbol:plus.circle' : undefined,
          params: { href: '/transaction/new?type=income' },
        },
        {
          id: 'transfer',
          title: 'Transfer',
          icon: Platform.OS === 'ios' ? 'symbol:arrow.left.arrow.right' : undefined,
          params: { href: '/transaction/new?type=transfer' },
        },
      ]);
    });
  }, []);

  useEffect(() => {
    if (!dbReady) return;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void recurringRepo.runDue();
      }
    });
    const Notifications = getNotifications();
    const notifSub = Notifications?.addNotificationResponseReceivedListener((response) => {
      const url = response.notification.request.content.data?.url;
      router.push(typeof url === 'string' ? (url as '/transaction/new') : '/transaction/new');
    });
    return () => {
      sub.remove();
      notifSub?.remove();
    };
  }, [dbReady]);

  if (initError) {
    return (
      <GluestackUIProvider mode={colorScheme === 'dark' ? 'dark' : 'light'}>
        <Box className="flex-1 items-center justify-center bg-background px-6">
          <Text size="md" bold className="text-center text-destructive">
            {initError}
          </Text>
        </Box>
      </GluestackUIProvider>
    );
  }

  if (!dbReady || (!fontsLoaded && !fontError)) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GluestackUIProvider mode={colorScheme === 'dark' ? 'dark' : 'light'}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <BiometricGate>
          <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="transaction/new"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen name="transaction/[id]" />
          <Stack.Screen
            name="transaction/edit/[id]"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="account/new"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="account/[id]"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="account/edit/[id]"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen name="settings/currency" />
          <Stack.Screen name="settings/categories" />
          <Stack.Screen name="settings/recurring" />
          <Stack.Screen name="settings/recurring/[id]" />
          <Stack.Screen name="settings/installments" />
          <Stack.Screen name="settings/backup" />
        </Stack>
        </BiometricGate>
      </ThemeProvider>
    </GluestackUIProvider>
    </GestureHandlerRootView>
  );
}
