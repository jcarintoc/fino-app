import React, { useState } from 'react';

import { CategoryManager } from '@/features/categories/components/CategoryManager';
import { ScreenContainer } from '@/shared/components/ScreenContainer';

import { SettingsHeader } from '../components/SettingsList';

export function CategoriesSettingsScreen() {
  const [dragging, setDragging] = useState(false);

  return (
    <ScreenContainer scrollable scrollEnabled={!dragging} contentClassName="gap-5">
      <SettingsHeader title="Categories" />
      <CategoryManager onDragStateChange={setDragging} />
    </ScreenContainer>
  );
}
