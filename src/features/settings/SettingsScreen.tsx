import {
  IconCurrencyDollar,
  IconDatabase,
  IconEyeOff,
  IconLock,
  IconPalette,
  IconRepeat,
  IconTags,
} from '@tabler/icons-react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';

import { Box } from '@/components/ui/box';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { useCategories } from '@/features/categories/hooks/useCategories';
import { recurringRepo } from '@/features/transactions/api/recurringRepo';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { dbEvents } from '@/shared/events/dbEvents';
import { type ThemeMode, useSettings } from '@/shared/hooks/useSettings';
import { getLocalAuthentication } from '@/shared/utils/biometrics';

import { SettingsGroup, SettingsRow } from './components/SettingsList';

const THEME_MODES: { key: ThemeMode; label: string }[] = [
  { key: 'system', label: 'System' },
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
];

export function SettingsScreen() {
  const { settings, updateSetting } = useSettings();
  const [securityMessage, setSecurityMessage] = useState<string | null>(null);
  const [activeRecurringCount, setActiveRecurringCount] = useState(0);
  const { categories: expenseCategories } = useCategories({ type: 'expense' });
  const { categories: incomeCategories } = useCategories({ type: 'income' });

  const loadRecurringCount = useCallback(async () => {
    const list = await recurringRepo.list();
    setActiveRecurringCount(list.filter((r) => r.isActive).length);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadRecurringCount);
    return dbEvents.subscribe('recurring', loadRecurringCount);
  }, [loadRecurringCount]);

  const activeCategoryCount = expenseCategories.length + incomeCategories.length;
  const currencyValue = settings.secondaryCurrencySymbol
    ? `${settings.currencySymbol} · ${settings.secondaryCurrencySymbol}`
    : settings.currencySymbol;
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  async function handleToggleBiometric(nextValue: boolean) {
    setSecurityMessage(null);
    const localAuth = getLocalAuthentication();
    if (!localAuth) {
      setSecurityMessage('App lock requires an updated app build on this device.');
      return;
    }

    if (nextValue) {
      const [hasHardware, isEnrolled] = await Promise.all([
        localAuth.hasHardwareAsync(),
        localAuth.isEnrolledAsync(),
      ]);
      if (!hasHardware || !isEnrolled) {
        setSecurityMessage('Set up Face ID or fingerprint on this device first.');
        return;
      }
    }

    const auth = await localAuth.authenticateAsync({
      promptMessage: nextValue ? 'Confirm to enable App Lock' : 'Confirm to turn off App Lock',
    });
    if (auth.success) {
      await updateSetting('biometric_lock', nextValue ? '1' : '0');
    }
  }

  return (
    <ScreenContainer scrollable contentClassName="gap-5">
      <Heading size="2xl" bold className="text-foreground">
        Settings
      </Heading>

      <SettingsGroup title="Money">
        <SettingsRow
          icon={IconCurrencyDollar}
          label="Currency"
          value={currencyValue}
          onPress={() => router.push('/settings/currency')}
        />
        <SettingsRow
          icon={IconTags}
          label="Categories"
          value={String(activeCategoryCount)}
          onPress={() => router.push('/settings/categories')}
        />
        <SettingsRow
          icon={IconRepeat}
          label="Recurring"
          value={String(activeRecurringCount)}
          onPress={() => router.push('/settings/recurring')}
        />
      </SettingsGroup>

      <SettingsGroup title="Display">
        <SettingsRow
          icon={IconEyeOff}
          label="Hide Balances"
          subtitle="Mask totals on Home & Wallets"
          trailing={
            <Switch
              value={settings.hideBalances}
              onValueChange={(val) =>
                updateSetting('hide_balances', val ? '1' : '0')
              }
            />
          }
        />
        <VStack space="sm" className="px-4 py-3">
          <HStack space="md" className="items-center">
            <Box className="h-8 w-8 items-center justify-center rounded-lg bg-muted">
              <Icon as={IconPalette} size="sm" className="text-foreground" />
            </Box>
            <Text size="sm" className="font-medium text-foreground">
              Appearance
            </Text>
          </HStack>
          <Box className="rounded-xl bg-muted p-1">
            <HStack space="xs">
              {THEME_MODES.map((mode) => {
                const active = settings.themeMode === mode.key;
                return (
                  <Pressable
                    key={mode.key}
                    onPress={() => updateSetting('theme_mode', mode.key)}
                    className={`flex-1 items-center rounded-lg py-1.5 ${
                      active
                        ? 'border border-border bg-card'
                        : 'border border-transparent'
                    }`}
                  >
                    <Text
                      size="xs"
                      bold
                      className={
                        active ? 'text-foreground' : 'text-muted-foreground'
                      }
                    >
                      {mode.label}
                    </Text>
                  </Pressable>
                );
              })}
            </HStack>
          </Box>
        </VStack>
      </SettingsGroup>

      <SettingsGroup
        title="Security"
        footer={securityMessage ?? undefined}
      >
        <SettingsRow
          icon={IconLock}
          label="App Lock"
          subtitle="Require Face ID or fingerprint"
          trailing={
            <Switch
              value={settings.biometricLock}
              onValueChange={(val) => void handleToggleBiometric(val)}
            />
          }
        />
      </SettingsGroup>

      <SettingsGroup title="Data">
        <SettingsRow
          icon={IconDatabase}
          label="Backup & Restore"
          subtitle="Export or restore local data"
          onPress={() => router.push('/settings/backup')}
        />
      </SettingsGroup>

      <VStack className="items-center pt-2">
        <Text size="2xs" className="text-muted-foreground">
          Fino v{appVersion}
        </Text>
      </VStack>
    </ScreenContainer>
  );
}
