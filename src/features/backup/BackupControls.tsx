import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';

import { backupService } from './backupService';

export function BackupControls() {
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function handleExport() {
    setBusy(true);
    setStatusMessage(null);
    try {
      await backupService.exportBackup();
      setStatusMessage('Your backup is ready to save or share.');
    } catch {
      setStatusMessage('Unable to create a backup right now.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRestore() {
    setBusy(true);
    setStatusMessage(null);
    try {
      const backup = await backupService.pickBackup();
      if (!backup) return;

      const { accounts, categories, transactions } = backup.data;
      Alert.alert(
        'Restore backup?',
        `Restore ${accounts.length} wallets, ${categories.length} categories, and ${transactions.length} entries? This replaces what is currently on this device.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Restore',
            style: 'destructive',
            onPress: async () => {
              await backupService.restoreBackup(backup);
              setStatusMessage('Your data has been restored.');
            },
          },
        ],
      );
    } catch {
      setStatusMessage("This file isn't a valid Fino backup.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="gap-3">
      <View className="gap-1">
        <Text className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Backup & Restore
        </Text>
        <Text className="text-xs text-zinc-500 dark:text-zinc-400">
          Save a copy of your wallets, categories, and entries so you can move to a new phone anytime.
        </Text>
      </View>

      <View className="flex-row gap-2.5">
        <Button
          label="Export Backup"
          onPress={handleExport}
          disabled={busy}
          className="flex-1"
        />
        <Button
          label="Restore"
          variant="secondary"
          onPress={handleRestore}
          disabled={busy}
          className="flex-1"
        />
      </View>

      {statusMessage ? (
        <Text className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
          {statusMessage}
        </Text>
      ) : null}
    </Card>
  );
}
