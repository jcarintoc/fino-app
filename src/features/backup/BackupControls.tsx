import React, { useState } from 'react';

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';

import { backupService, type BackupPayload } from './backupService';

export function BackupControls() {
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<BackupPayload | null>(null);
  const [status, setStatus] = useState<{ message: string; isError: boolean } | null>(null);

  async function handleExport() {
    setBusy(true);
    setStatus(null);
    try {
      await backupService.exportBackup();
      setStatus({
        message: 'Your backup is ready to save or share.',
        isError: false,
      });
    } catch {
      setStatus({
        message: 'Unable to create a backup right now.',
        isError: true,
      });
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
    <Card className="rounded-2xl">
      <VStack space="md">
        <VStack space="xs">
          <Heading size="md" className="text-foreground">
            Backup & Restore
          </Heading>
          <Text size="xs" className="text-muted-foreground">
            Save a copy of your wallets, categories, and entries so you can move to a new phone anytime.
          </Text>
        </VStack>

        <HStack space="sm">
          <Button
            size="default"
            onPress={handleExport}
            isDisabled={busy}
            className="flex-1 rounded-xl"
          >
            {busy ? <ButtonSpinner /> : null}
            <ButtonText>Export Backup</ButtonText>
          </Button>
          <Button
            size="default"
            variant="secondary"
            onPress={handleRestore}
            isDisabled={busy}
            className="flex-1 rounded-xl"
          >
            <ButtonText>Restore</ButtonText>
          </Button>
        </HStack>

        {status ? (
          <Text
            size="xs"
            className={`font-medium ${
              status.isError ? 'text-destructive' : 'text-primary'
            }`}
          >
            {status.message}
          </Text>
        ) : null}
      </VStack>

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
    </Card>
  );
}
