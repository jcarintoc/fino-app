import React from 'react';

import { BackupControls } from '@/features/backup/BackupControls';
import { ScreenContainer } from '@/shared/components/ScreenContainer';

import { SettingsHeader } from '../components/SettingsList';

export function BackupSettingsScreen() {
  return (
    <ScreenContainer scrollable contentClassName="gap-5">
      <SettingsHeader title="Backup & Restore" />
      <BackupControls />
    </ScreenContainer>
  );
}
