import { IconArchiveOff, IconPlus } from '@tabler/icons-react-native';
import React, { useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HStack } from '@/components/ui/hstack';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { SettingsGroup } from '@/features/settings/components/SettingsList';
import { EntityIcon } from '@/shared/components/EntityIcon';
import { DEFAULT_ENTITY_COLOR, ICON_MAP } from '@/shared/constants/iconMap';
import { useSettings } from '@/shared/hooks/useSettings';

import { categoryRepo } from '../api/categoryRepo';
import { useCategories } from '../hooks/useCategories';
import type { Category, CategoryType } from '../types/category.types';
import { CategoryEditDialog } from './CategoryEditDialog';
import { DraggableCategoryRow } from './DraggableCategoryRow';

const CATEGORY_EMOJIS = [
  '🍔',
  '🛒',
  '🚗',
  '⚡',
  '🛍️',
  '💊',
  '🎮',
  '💼',
  '💻',
  '🎁',
  '🏠',
  '🏷️',
];

interface CategoryManagerProps {
  onDragStateChange?: (dragging: boolean) => void;
}

export function CategoryManager({ onDragStateChange }: CategoryManagerProps) {
  const { settings } = useSettings();
  const [activeType, setActiveType] = useState<CategoryType>('expense');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🏷️');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const activeDragIndex = useSharedValue(-1);
  const dragY = useSharedValue(0);

  const { categories } = useCategories({ type: activeType, includeArchived: true });
  const activeCategories = categories.filter((c) => !c.isArchived);
  const archivedCategories = categories.filter((c) => c.isArchived);

  async function handleReorder(fromIndex: number, toIndex: number) {
    const ids = activeCategories.map((c) => c.id);
    const [moved] = ids.splice(fromIndex, 1);
    ids.splice(toIndex, 0, moved);
    await categoryRepo.reorder(ids);
    activeDragIndex.set(-1);
    dragY.set(0);
  }

  async function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) return;
    await categoryRepo.create({
      name: trimmed,
      type: activeType,
      icon,
      color: DEFAULT_ENTITY_COLOR,
    });
    setName('');
    setIcon('🏷️');
    setShowEmojiPicker(false);
    setShowAdd(false);
  }

  function renderArchivedGroup(list: typeof categories) {
    return (
      <SettingsGroup title={`Archived (${list.length})`}>
        {list.map((cat) => (
          <HStack key={cat.id} className="min-h-[54px] items-center justify-between px-4 py-2.5">
            <HStack space="md" className="flex-1 items-center pr-2">
              <Box className="h-8 w-8 items-center justify-center rounded-lg bg-muted">
                <EntityIcon
                  icon={cat.icon}
                  fallbackEmoji="🏷️"
                  iconSize="sm"
                  emojiSize="md"
                />
              </Box>
              <Text
                size="sm"
                isTruncated
                numberOfLines={1}
                className="font-medium text-muted-foreground"
              >
                {cat.name}
              </Text>
            </HStack>

            <Button
              variant="ghost"
              size="icon"
              onPress={() => categoryRepo.setArchived(cat.id, false)}
              accessibilityLabel="Restore category"
            >
              <ButtonIcon as={IconArchiveOff} className="text-primary" />
            </Button>
          </HStack>
        ))}
      </SettingsGroup>
    );
  }

  return (
    <VStack space="lg">
      <HStack space="sm" className="items-center">
        <Box className="flex-1 rounded-xl bg-muted p-1">
          <HStack space="xs">
            {(['expense', 'income'] as const).map((type) => {
              const active = activeType === type;
              return (
                <Pressable
                  key={type}
                  onPress={() => setActiveType(type)}
                  className={`flex-1 items-center rounded-lg py-1.5 ${
                    active ? 'border border-border bg-card' : 'border border-transparent'
                  }`}
                >
                  <Text
                    size="xs"
                    bold
                    className={`capitalize ${
                      active ? 'text-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    {type}
                  </Text>
                </Pressable>
              );
            })}
          </HStack>
        </Box>

        <Button
          size="sm"
          variant={showAdd ? 'outline' : 'default'}
          onPress={() => setShowAdd((v) => !v)}
          className="h-9 rounded-xl px-3"
        >
          {!showAdd ? <ButtonIcon as={IconPlus} /> : null}
          <ButtonText>{showAdd ? 'Cancel' : 'Add'}</ButtonText>
        </Button>
      </HStack>

      {showAdd ? (
        <Card size="sm" className="gap-3 rounded-2xl p-4">
          <HStack space="sm" className="items-center">
            <Pressable
              onPress={() => setShowEmojiPicker((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel="Choose category emoji"
              className={`h-11 w-11 items-center justify-center rounded-xl border ${
                showEmojiPicker ? 'border-primary bg-accent' : 'border-border bg-background'
              }`}
            >
              <EntityIcon icon={icon} fallbackEmoji="🏷️" iconSize="lg" emojiSize="xl" />
            </Pressable>
            <Input className="h-11 flex-1 rounded-xl bg-background">
              <InputField
                value={name}
                onChangeText={setName}
                placeholder="Category name"
              />
            </Input>
          </HStack>

          {showEmojiPicker ? (
            <VStack space="sm" className="rounded-xl border border-border bg-background p-3">
              <Box className="flex-row flex-wrap gap-2">
                {CATEGORY_EMOJIS.map((emoji) => {
                  const active = icon === emoji;
                  return (
                    <Pressable
                      key={emoji}
                      onPress={() => {
                        setIcon(emoji);
                        setShowEmojiPicker(false);
                      }}
                      className={`h-10 w-10 items-center justify-center rounded-xl border ${
                        active ? 'border-primary bg-accent' : 'border-border bg-card'
                      }`}
                    >
                      <Text size="lg">{emoji}</Text>
                    </Pressable>
                  );
                })}
              </Box>
              <Input className="h-10 rounded-xl bg-card">
                <InputField
                  value={icon in ICON_MAP || CATEGORY_EMOJIS.includes(icon) ? '' : icon}
                  onChangeText={(val) => {
                    if (val) setIcon(val);
                  }}
                  placeholder="Or pick any emoji from keyboard..."
                  maxLength={4}
                />
              </Input>
            </VStack>
          ) : null}

          <Button
            size="default"
            onPress={handleAdd}
            isDisabled={!name.trim()}
            className="w-full rounded-xl"
          >
            <ButtonText>Save Category</ButtonText>
          </Button>
        </Card>
      ) : null}

      <SettingsGroup title={`Active (${activeCategories.length})`}>
        {activeCategories.length === 0 ? (
          <Box className="px-4 py-5">
            <Text size="sm" className="text-center text-muted-foreground">
              No active categories yet.
            </Text>
          </Box>
        ) : (
          activeCategories.map((cat, index) => (
            <DraggableCategoryRow
              key={cat.id}
              category={cat}
              index={index}
              totalCount={activeCategories.length}
              currencySymbol={settings.currencySymbol}
              currencyDecimals={settings.currencyDecimals}
              activeDragIndex={activeDragIndex}
              dragY={dragY}
              onDragStateChange={(dragging) => onDragStateChange?.(dragging)}
              onReorder={(from, to) => void handleReorder(from, to)}
              onEdit={setEditingCategory}
              onArchive={(c) => void categoryRepo.setArchived(c.id, true)}
            />
          ))
        )}
      </SettingsGroup>

      {archivedCategories.length > 0 ? renderArchivedGroup(archivedCategories) : null}

      <CategoryEditDialog
        key={editingCategory?.id ?? 'closed'}
        category={editingCategory}
        onClose={() => setEditingCategory(null)}
      />
    </VStack>
  );
}
