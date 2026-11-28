import { IconDownload, IconFileSpreadsheet, IconUpload } from '@tabler/icons-react-native';
import React, { useState } from 'react';
import { ActivityIndicator } from 'react-native';

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { SettingsGroup, SettingsRow } from '@/features/settings/components/SettingsList';

import { backupService, type BackupPayload } from './backupService';
import { csvService } from './csvService';

export function BackupControls() {
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<BackupPayload | null>(null);
  const [status, setStatus] = useState<{ message: string; isError: boolean } | null>(null);

  async function runExport(
    action: () => Promise<void>,
    successMessage: string,
    errorMessage: string,
  ) {
    setBusy(true);
    setStatus(null);
    try {
      await action();
      setStatus({ message: successMessage, isError: false });
    } catch {
      setStatus({ message: errorMessage, isError: true });
    } finally {
      setBusy(false);
    }
  }

  async function handleRestore() {
    setBusy(true);
    setStatus(null);
    try {
      const backup = await backupService.pickBackup();
      if (!backup) return;
      setPendingBackup(backup);
    } catch {
      setStatus({
        message: "This file isn't a valid Fino backup.",
        isError: true,
      });
    } finally {
      setBusy(false);
    }
  }

  async function confirmRestore() {
    if (!pendingBackup) return;
    setRestoring(true);
    try {
      await backupService.restoreBackup(pendingBackup);
      setPendingBackup(null);
      setStatus({
        message: 'Your data has been restored.',
        isError: false,
      });
    } catch {
      setPendingBackup(null);
      setStatus({
        message: 'Unable to restore this backup right now.',
        isError: true,
      });
    } finally {
      setRestoring(false);
    }
  }

  const counts = pendingBackup?.data;

  return (
    <>
      <SettingsGroup
        title="Local Data"
        footer={
          status?.message ??
          'Save a portable copy of your wallets, categories, and entries to move to another phone anytime.'
        }
      >
        <SettingsRow
          icon={IconUpload}
          label="Export Backup"
          subtitle="Save or share a JSON copy"
          disabled={busy}
          trailing={busy ? <ActivityIndicator size="small" /> : undefined}
          onPress={() =>
            void runExport(
              () => backupService.exportBackup(),
              'Your backup is ready to save or share.',
              'Unable to create a backup right now.',
            )
          }
        />
        <SettingsRow
          icon={IconFileSpreadsheet}
          label="Export CSV"
          subtitle="Open your entries in Excel or Sheets"
          disabled={busy}
          onPress={() =>
            void runExport(
              () => csvService.exportAll(),
              'Your spreadsheet export is ready to save or share.',
              'Unable to export a spreadsheet right now.',
            )
          }
        />
        <SettingsRow
          icon={IconDownload}
          label="Restore from File"
          subtitle="Replace data on this device"
          disabled={busy}
          onPress={() => void handleRestore()}
        />
      </SettingsGroup>

      {status?.isError ? (
        <Text size="xs" className="px-1 font-medium text-destructive">
          {status.message}
        </Text>
      ) : null}

      <AlertDialog
        isOpen={Boolean(pendingBackup)}
        onClose={() => {
          if (!restoring) setPendingBackup(null);
        }}
      >
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading size="lg" className="text-foreground">
              Restore backup?
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="mt-2 mb-4">
            <Text size="sm" className="text-muted-foreground">
              {counts
                ? `Restore ${counts.accounts.length} wallets, ${counts.categories.length} categories, and ${counts.transactions.length} entries? This replaces what is currently on this device.`
                : ''}
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button
              variant="outline"
              size="sm"
              onPress={() => setPendingBackup(null)}
              isDisabled={restoring}
            >
              <ButtonText>Cancel</ButtonText>
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onPress={confirmRestore}
              isDisabled={restoring}
            >
              {restoring ? <ButtonSpinner /> : null}
              <ButtonText>{restoring ? 'Restoring...' : 'Restore'}</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
