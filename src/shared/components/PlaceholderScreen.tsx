import { router } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';

import { Button } from './Button';
import { ScreenContainer } from './ScreenContainer';

interface PlaceholderScreenProps {
  title: string;
  subtitle?: string;
  showClose?: boolean;
}

export function PlaceholderScreen({ title, subtitle, showClose }: PlaceholderScreenProps) {
  return (
    <ScreenContainer>
      <View className="flex-1 items-center justify-center gap-3">
        <Text className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{title}</Text>
        {subtitle ? (
          <Text className="text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</Text>
        ) : null}
        {showClose ? (
          <Button label="Close" variant="secondary" onPress={() => router.back()} />
        ) : null}
      </View>
    </ScreenContainer>
  );
}
