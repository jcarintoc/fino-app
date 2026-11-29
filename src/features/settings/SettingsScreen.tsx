import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import {
  IconBell,
  IconClock,
  IconCreditCard,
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
import { Platform } from 'react-native';

import { Box } from '@/components/ui/box';
import { Button, ButtonText } from '@/components/ui/button';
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
import {
  disableDailyReminder,
  enableDailyReminder,
  formatDisplayTime,
  formatTimeHHMM,
  parseTimeHHMM,
} from '@/shared/utils/reminders';

import { SettingsGroup, SettingsRow } from './components/SettingsList';

const THEME_MODES: { key: ThemeMode; label: string }[] = [
  { key: 'system', label: 'System' },
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
];

export function SettingsScreen() {
  const { settings, updateSetting } = useSettings();
  const [securityMessage, setSecurityMessage] = useState<string | null>(null);
  const [reminderMessage, setReminderMessage] = useState<string | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [activeSubscriptionCount, setActiveSubscriptionCount] = useState(0);
  const [activeInstallmentCount, setActiveInstallmentCount] = useState(0);
  const { categories: expenseCategories } = useCategories({ type: 'expense' });
  const { categories: incomeCategories } = useCategories({ type: 'income' });

  const loadRecurringCount = useCallback(async () => {
    const list = await recurringRepo.list();
    setActiveSubscriptionCount(
      list.filter((r) => r.isActive && r.totalPayments === null).length,
    );
    setActiveInstallmentCount(
      list.filter((r) => r.isActive && r.totalPayments !== null).length,
    );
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

  async function handleToggleReminder(nextValue: boolean) {
    setReminderMessage(null);
    if (!nextValue) {
      await disableDailyReminder();
      await updateSetting('daily_reminder', '0');
      setShowTimePicker(false);
      return;
    }

    const { hour, minute } = parseTimeHHMM(settings.dailyReminderTime);
    const status = await enableDailyReminder(hour, minute);
    if (status === 'unavailable') {
      setReminderMessage('Reminders require an updated app build on this device.');
      return;
    }
    if (status === 'denied') {
      setReminderMessage('Turn on notifications for Fino in your phone settings.');
      return;
    }
    await updateSetting('daily_reminder', '1');
  }

  async function handleChangeReminderTime(pickedDate: Date) {
    const hhmm = formatTimeHHMM(pickedDate);
    await updateSetting('daily_reminder_time', hhmm);
    if (settings.dailyReminder) {
      await enableDailyReminder(pickedDate.getHours(), pickedDate.getMinutes());
    }
  }

  const reminderDate = (() => {
    const { hour, minute } = parseTimeHHMM(settings.dailyReminderTime);
    const d = new Date();
    d.setHours(hour, minute, 0, 0);
    return d;
  })();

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
          label="Subscriptions"
          value={String(activeSubscriptionCount)}
          onPress={() => router.push('/settings/recurring')}
        />
        <SettingsRow
          icon={IconCreditCard}
          label="Installments"
          value={String(activeInstallmentCount)}
          onPress={() => router.push('/settings/installments')}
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

      <SettingsGroup
        title="Reminders"
        footer={reminderMessage ?? undefined}
      >
        <SettingsRow
          icon={IconBell}
          label="Daily reminder"
          subtitle="Nudge to log today's spending"
          trailing={
            <Switch
              value={settings.dailyReminder}
              onValueChange={(val) => void handleToggleReminder(val)}
            />
          }
        />
        {settings.dailyReminder ? (
          <>
            <SettingsRow
              icon={IconClock}
              label="Reminder time"
              value={formatDisplayTime(settings.dailyReminderTime)}
              onPress={() => setShowTimePicker((v) => !v)}
            />
            {showTimePicker ? (
              <Box className="px-4 pb-3">
                <DateTimePicker
                  value={reminderDate}
                  mode="time"
                  onChange={(_event, date) => {
                    if (Platform.OS === 'android') setShowTimePicker(false);
                    if (date) void handleChangeReminderTime(date);
                  }}
                  onDismiss={() => setShowTimePicker(false)}
                />
                {Platform.OS === 'ios' ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onPress={() => setShowTimePicker(false)}
                    className="mt-1 self-end rounded-lg"
                  >
                    <ButtonText>Done</ButtonText>
                  </Button>
                ) : null}
              </Box>
            ) : null}
          </>
        ) : null}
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
