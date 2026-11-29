import { IconLock } from '@tabler/icons-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { Box } from '@/components/ui/box';
import { Button, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { getDb } from '@/db/client';
import { getLocalAuthentication } from '@/shared/utils/biometrics';

let lockSuppressed = false;
let suppressUntilMs = 0;

export async function runWithBiometricLockSuppressed<T>(
  task: () => Promise<T>,
): Promise<T> {
  lockSuppressed = true;
  try {
    return await task();
  } finally {
    lockSuppressed = false;
    suppressUntilMs = Date.now() + 2000;
  }
}

export function BiometricGate({ children }: { children: React.ReactNode }) {
  const [checked, setChecked] = useState(false);
  const [locked, setLocked] = useState(false);
  const appStateRef = useRef<string | null | undefined>(AppState.currentState);
  const authInFlightRef = useRef(false);

  const promptUnlock = useCallback(async () => {
    const localAuth = getLocalAuthentication();
    if (!localAuth) {
      setLocked(false);
      return;
    }
    if (authInFlightRef.current) return;
    authInFlightRef.current = true;
    try {
      const result = await localAuth.authenticateAsync({
        promptMessage: 'Unlock Fino',
      });
      if (result.success) {
        setLocked(false);
      }
    } finally {
      authInFlightRef.current = false;
    }
  }, []);

  const lockIfEnabled = useCallback(async () => {
    const db = await getDb();
    const row = await db.getFirstAsync<{ value: string }>(
      "SELECT value FROM app_settings WHERE key = 'biometric_lock';",
    );
    if (row?.value === '1' && getLocalAuthentication()) {
      setLocked(true);
      void promptUnlock();
    }
  }, [promptUnlock]);

  useEffect(() => {
    void (async () => {
      await lockIfEnabled();
      setChecked(true);
    })();
  }, [lockIfEnabled]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;

      if (prevState === 'background' && nextState === 'active') {
        if (lockSuppressed || Date.now() < suppressUntilMs) return;
        void lockIfEnabled();
      }
    });

    return () => sub.remove();
  }, [lockIfEnabled]);

  if (!checked) return null;

  return (
    <Box className="flex-1">
      {children}
      {locked ? (
        <Box className="absolute inset-0 z-50 items-center justify-center bg-background px-8">
          <VStack space="lg" className="items-center">
            <Box className="h-16 w-16 items-center justify-center rounded-3xl bg-muted">
              <Icon as={IconLock} size="xl" className="text-foreground" />
            </Box>
            <VStack space="xs" className="items-center">
              <Heading size="xl" bold className="text-foreground">
                Fino is locked
              </Heading>
              <Text size="sm" className="text-center text-muted-foreground">
                Verify your identity to view your balances and entries.
              </Text>
            </VStack>
            <Button
              size="lg"
              onPress={() => void promptUnlock()}
              className="rounded-full px-8"
            >
              <ButtonText>Unlock</ButtonText>
            </Button>
          </VStack>
        </Box>
      ) : null}
    </Box>
  );
}
