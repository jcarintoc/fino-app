import React from 'react';
import { ScrollView } from 'react-native';

import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';

import { useCategories } from '../hooks/useCategories';
import type { CategoryType } from '../types/category.types';

interface CategoryFilterPickerProps {
  type?: CategoryType;
  selectedId: string | null;
  onSelect: (categoryId: string | null) => void;
}

export function CategoryFilterPicker({
  type,
  selectedId,
  onSelect,
}: CategoryFilterPickerProps) {
  const { categories } = useCategories({ type });

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 6 }}
    >
      <HStack space="xs">
        {categories.map((cat) => {
          const active = cat.id === selectedId;
          return (
            <Pressable
              key={cat.id}
              onPress={() => onSelect(active ? null : cat.id)}
              className={`rounded-full border px-3 py-1.5 ${
                active
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-card'
              }`}
            >
              <Text
                size="xs"
                bold={active}
                className={active ? 'text-primary' : 'text-foreground'}
              >
                {cat.name}
              </Text>
            </Pressable>
          );
        })}
      </HStack>
    </ScrollView>
  );
}
