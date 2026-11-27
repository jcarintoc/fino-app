import '../global.css';

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Text, View, useColorScheme } from 'react-native';

import { initializeDatabase } from '@/db/migrations';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [dbReady, setDbReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        await initializeDatabase();
        setDbReady(true);
      } catch (err) {
        setInitError(err instanceof Error ? err.message : 'Unable to start local storage.');
      } finally {
        SplashScreen.hideAsync().catch(() => {});
      }
    })();
  }, []);

  if (initError) {
    return (
      <View className="flex-1 items-center justify-center bg-zinc-50 px-6 dark:bg-zinc-950">
        <Text className="text-center text-base font-semibold text-rose-600 dark:text-rose-400">
          {initError}
        </Text>
      </View>
    );
  }

  if (!dbReady) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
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
          name="account/[id]"
          options={{ presentation: 'modal' }}
        />
      </Stack>
    </ThemeProvider>
  );
}
