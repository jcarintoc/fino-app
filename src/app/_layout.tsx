import '../global.css';

import {
  GoogleSans_400Regular,
  GoogleSans_500Medium,
  GoogleSans_600SemiBold,
  GoogleSans_700Bold,
  useFonts,
} from '@expo-google-fonts/google-sans';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { Box } from '@/components/ui/box';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { Text } from '@/components/ui/text';
import { getDb } from '@/db/client';
import { initializeDatabase } from '@/db/migrations';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts({
    GoogleSans_400Regular,
    GoogleSans_500Medium,
    GoogleSans_600SemiBold,
    GoogleSans_700Bold,
  });
  const [dbReady, setDbReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        await initializeDatabase();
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
    if ((dbReady || initError) && (fontsLoaded || fontError)) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [dbReady, initError, fontsLoaded, fontError]);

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
    <GluestackUIProvider mode={colorScheme === 'dark' ? 'dark' : 'light'}>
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
    </GluestackUIProvider>
  );
}
