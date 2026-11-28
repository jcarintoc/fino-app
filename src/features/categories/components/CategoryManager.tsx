import { IconArchive, IconArchiveOff, IconPlus, IconTarget } from '@tabler/icons-react-native';
import React, { useState } from 'react';

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { SettingsGroup } from '@/features/settings/components/SettingsList';
import { EntityIcon } from '@/shared/components/EntityIcon';
import { DEFAULT_ENTITY_COLOR, ICON_MAP } from '@/shared/constants/iconMap';
import { useSettings } from '@/shared/hooks/useSettings';
import { formatMoney, parseMoneyToMinor } from '@/shared/utils/money';

import { categoryRepo } from '../api/categoryRepo';
import { useCategories } from '../hooks/useCategories';
import type { Category, CategoryType } from '../types/category.types';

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

export function CategoryManager() {
  const { settings } = useSettings();
  const [activeType, setActiveType] = useState<CategoryType>('expense');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🏷️');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [editingBudgetCat, setEditingBudgetCat] = useState<Category | null>(null);
  const [budgetInput, setBudgetInput] = useState('');

  const { categories } = useCategories({ type: activeType, includeArchived: true });
  const activeCategories = categories.filter((c) => !c.isArchived);
  const archivedCategories = categories.filter((c) => c.isArchived);

  function openBudgetDialog(cat: Category) {
    setEditingBudgetCat(cat);
    setBudgetInput(
      cat.monthlyBudgetMinor && cat.monthlyBudgetMinor > 0
        ? String(cat.monthlyBudgetMinor / Math.pow(10, settings.currencyDecimals))
        : '',
    );
  }

  async function saveBudget(minor: number | null) {
    if (!editingBudgetCat) return;
    await categoryRepo.setMonthlyBudget(editingBudgetCat.id, minor);
    setEditingBudgetCat(null);
  }

  function handleSaveBudget() {
    const trimmed = budgetInput.trim();
    if (!trimmed) {
      void saveBudget(null);
      return;
    }
    const minor = parseMoneyToMinor(trimmed, settings.currencyDecimals);
    if (minor === null || minor <= 0) return;
    void saveBudget(minor);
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

  function renderCategoryGroup(title: string, list: typeof categories, emptyText?: string) {
    return (
      <SettingsGroup title={title}>
        {list.length === 0 && emptyText ? (
          <Box className="px-4 py-5">
            <Text size="sm" className="text-center text-muted-foreground">
              {emptyText}
            </Text>
          </Box>
        ) : (
          list.map((cat) => (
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
                <VStack className="flex-1">
                  <Text
                    size="sm"
                    isTruncated
                    numberOfLines={1}
                    className={`font-medium ${
                      cat.isArchived ? 'text-muted-foreground' : 'text-foreground'
                    }`}
                  >
                    {cat.name}
                  </Text>
                  {cat.type === 'expense' && cat.monthlyBudgetMinor && cat.monthlyBudgetMinor > 0 ? (
                    <Text size="xs" className="text-muted-foreground">
                      Budget: {formatMoney(cat.monthlyBudgetMinor, settings.currencySymbol, settings.currencyDecimals)} / mo
                    </Text>
                  ) : null}
                </VStack>
              </HStack>

              <HStack space="xs" className="items-center">
                {!cat.isArchived && cat.type === 'expense' ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    onPress={() => openBudgetDialog(cat)}
                    accessibilityLabel={`Set monthly budget for ${cat.name}`}
                  >
                    <ButtonIcon
                      as={IconTarget}
                      className={cat.monthlyBudgetMinor ? 'text-primary' : 'text-muted-foreground'}
                    />
                  </Button>
                ) : null}
                <Button
                  variant="ghost"
                  size="icon"
                  onPress={() => categoryRepo.setArchived(cat.id, !cat.isArchived)}
                  accessibilityLabel={
                    cat.isArchived ? 'Restore category' : 'Archive category'
                  }
                >
                  <ButtonIcon
                    as={cat.isArchived ? IconArchiveOff : IconArchive}
                    className={
                      cat.isArchived ? 'text-primary' : 'text-muted-foreground'
                    }
                  />
                </Button>
              </HStack>
            </HStack>
          ))
        )}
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

      {renderCategoryGroup(
        `Active (${activeCategories.length})`,
        activeCategories,
        'No active categories yet.',
      )}

      {archivedCategories.length > 0
        ? renderCategoryGroup(
            `Archived (${archivedCategories.length})`,
            archivedCategories,
          )
        : null}

      <AlertDialog
        isOpen={editingBudgetCat !== null}
        onClose={() => setEditingBudgetCat(null)}
      >
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading size="md" bold className="text-foreground">
              Monthly budget · {editingBudgetCat?.name}
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="py-3">
            <VStack space="sm">
              <Text size="sm" className="text-muted-foreground">
                Set a monthly cap in {settings.currencySymbol}. Leave blank to remove.
              </Text>
              <Input className="h-11 rounded-xl bg-background">
                <InputField
                  value={budgetInput}
                  onChangeText={setBudgetInput}
                  keyboardType="decimal-pad"
                  placeholder={`0.${'0'.repeat(settings.currencyDecimals)}`}
                />
              </Input>
            </VStack>
          </AlertDialogBody>
          <AlertDialogFooter>
            <HStack space="sm" className="w-full justify-end">
              {editingBudgetCat?.monthlyBudgetMinor ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => void saveBudget(null)}
                >
                  <ButtonText className="text-destructive">Clear</ButtonText>
                </Button>
              ) : null}
              <Button
                variant="outline"
                size="sm"
                onPress={() => setEditingBudgetCat(null)}
              >
                <ButtonText>Cancel</ButtonText>
              </Button>
              <Button size="sm" onPress={handleSaveBudget}>
                <ButtonText>Save</ButtonText>
              </Button>
            </HStack>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </VStack>
  );
}
