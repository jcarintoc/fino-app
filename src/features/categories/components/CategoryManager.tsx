import { IconArchive, IconArchiveOff, IconPlus } from '@tabler/icons-react-native';
import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { COLOR_PALETTE, ICON_MAP, getIconComponent, type IconKey } from '@/shared/constants/iconMap';

import { categoryRepo } from '../api/categoryRepo';
import { useCategories } from '../hooks/useCategories';
import type { CategoryType } from '../types/category.types';

const CATEGORY_ICONS: IconKey[] = [
  'food',
  'groceries',
  'transport',
  'bills',
  'shopping',
  'health',
  'entertainment',
  'salary',
  'freelance',
  'gift',
  'home',
  'tag',
];

export function CategoryManager() {
  const [activeType, setActiveType] = useState<CategoryType>('expense');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<IconKey>('tag');
  const [color, setColor] = useState<string>(COLOR_PALETTE[0]);

  const { categories } = useCategories({ type: activeType, includeArchived: true });

  async function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) return;
    await categoryRepo.create({
      name: trimmed,
      type: activeType,
      icon,
      color,
    });
    setName('');
    setShowAdd(false);
  }

  return (
    <Card className="gap-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Categories
        </Text>
        <Pressable
          onPress={() => setShowAdd((v) => !v)}
          className="flex-row items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 dark:bg-emerald-950/40"
        >
          <IconPlus size={16} color="#10B981" />
          <Text className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {showAdd ? 'Cancel' : 'Add'}
          </Text>
        </Pressable>
      </View>

      <View className="flex-row rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
        {(['expense', 'income'] as const).map((type) => (
          <Pressable
            key={type}
            onPress={() => setActiveType(type)}
            className={`flex-1 items-center rounded-lg py-1.5 ${
              activeType === type ? 'bg-white dark:bg-zinc-900' : ''
            }`}
          >
            <Text
              className={`text-xs font-semibold capitalize ${
                activeType === type
                  ? 'text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {type}
            </Text>
          </Pressable>
        ))}
      </View>

      {showAdd ? (
        <View className="gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Category name"
            placeholderTextColor="#71717A"
            className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />

          <View className="flex-row flex-wrap gap-2">
            {CATEGORY_ICONS.map((key) => {
              const Icon = ICON_MAP[key];
              const selected = icon === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setIcon(key)}
                  className={`h-9 w-9 items-center justify-center rounded-lg border ${
                    selected
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                      : 'border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  <Icon size={18} color={selected ? color : '#71717A'} />
                </Pressable>
              );
            })}
          </View>

          <View className="flex-row flex-wrap gap-2">
            {COLOR_PALETTE.map((c) => (
              <Pressable
                key={c}
                onPress={() => setColor(c)}
                className={`h-7 w-7 rounded-full border-2 ${
                  color === c ? 'border-zinc-900 dark:border-white' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </View>

          <Button label="Save Category" onPress={handleAdd} disabled={!name.trim()} />
        </View>
      ) : null}

      <View className="gap-2">
        {categories.map((cat) => {
          const Icon = getIconComponent(cat.icon);
          return (
            <View
              key={cat.id}
              className="flex-row items-center justify-between rounded-xl bg-zinc-50 px-3 py-2.5 dark:bg-zinc-950"
            >
              <View className="flex-row items-center gap-2.5">
                <View
                  className="h-8 w-8 items-center justify-center rounded-full"
                  style={{ backgroundColor: `${cat.color}20` }}
                >
                  <Icon size={16} color={cat.color} />
                </View>
                <Text
                  className={`text-sm font-medium ${
                    cat.isArchived
                      ? 'text-zinc-400 line-through dark:text-zinc-600'
                      : 'text-zinc-900 dark:text-zinc-100'
                  }`}
                >
                  {cat.name}
                </Text>
              </View>

              <Pressable
                onPress={() => categoryRepo.setArchived(cat.id, !cat.isArchived)}
                className="p-1.5"
              >
                {cat.isArchived ? (
                  <IconArchiveOff size={18} color="#10B981" />
                ) : (
                  <IconArchive size={18} color="#71717A" />
                )}
              </Pressable>
            </View>
          );
        })}
      </View>
    </Card>
  );
}
