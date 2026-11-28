import '../global.css';

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Appearance, AppState, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Box } from '@/components/ui/box';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { Text } from '@/components/ui/text';
import { getDb } from '@/db/client';
import { initializeDatabase } from '@/db/migrations';
import { recurringRepo } from '@/features/transactions/api/recurringRepo';
import { BiometricGate } from '@/shared/components/BiometricGate';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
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
        const themeRow = await db.getFirstAsync<{ value: string }>(
          "SELECT value FROM app_settings WHERE key = 'theme_mode';",
        );
        if (themeRow?.value === 'light' || themeRow?.value === 'dark') {
          Appearance.setColorScheme(themeRow.value);
        }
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
    if (!dbReady) return;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void recurringRepo.runDue();
      }
    });
    return () => sub.remove();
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
          <Stack.Screen
            name="transaction/[id]"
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
          <Stack.Screen name="settings/backup" />
        </Stack>
        </BiometricGate>
      </ThemeProvider>
    </GluestackUIProvider>
    </GestureHandlerRootView>
  );
}
