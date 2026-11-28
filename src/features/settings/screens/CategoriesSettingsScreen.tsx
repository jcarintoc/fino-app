import React from 'react';

import { CategoryManager } from '@/features/categories/components/CategoryManager';
import { ScreenContainer } from '@/shared/components/ScreenContainer';

import { SettingsHeader } from '../components/SettingsList';

export function CategoriesSettingsScreen() {
  return (
    <ScreenContainer scrollable contentClassName="gap-5">
      <SettingsHeader title="Categories" />
      <CategoryManager />
    </ScreenContainer>
  );
}
