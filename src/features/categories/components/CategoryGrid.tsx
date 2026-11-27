import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { getIconComponent } from '@/shared/constants/iconMap';

import { useCategories } from '../hooks/useCategories';
import type { CategoryType } from '../types/category.types';

interface CategoryGridProps {
  type: CategoryType;
  selectedId: string | null;
  onSelect: (categoryId: string) => void;
}

export function CategoryGrid({ type, selectedId, onSelect }: CategoryGridProps) {
  const { categories } = useCategories({ type });

  return (
    <View className="flex-row flex-wrap gap-2">
      {categories.map((cat) => {
        const Icon = getIconComponent(cat.icon);
        const isSelected = cat.id === selectedId;

        return (
          <Pressable
            key={cat.id}
            onPress={() => onSelect(cat.id)}
            className={`w-[31.5%] items-center rounded-2xl border px-2 py-2.5 ${
              isSelected
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
            }`}
          >
            <View
              className="mb-1 h-9 w-9 items-center justify-center rounded-full"
              style={{ backgroundColor: `${cat.color}20` }}
            >
              <Icon size={18} color={cat.color} />
            </View>
            <Text
              numberOfLines={1}
              className={`text-center text-xs font-medium ${
                isSelected
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-zinc-700 dark:text-zinc-300'
              }`}
            >
              {cat.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
