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
import { Button, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { EntityIcon } from '@/shared/components/EntityIcon';
import { useSettings } from '@/shared/hooks/useSettings';
import { parseMoneyToMinor } from '@/shared/utils/money';

import { categoryRepo } from '../api/categoryRepo';
import type { Category } from '../types/category.types';
import { CategoryIconPicker } from './CategoryIconPicker';

interface CategoryEditDialogProps {
  category: Category | null;
  onClose: () => void;
}

export function CategoryEditDialog({ category, onClose }: CategoryEditDialogProps) {
  const { settings } = useSettings();
  const [name, setName] = useState(category?.name ?? '');
  const [icon, setIcon] = useState(category?.icon ?? '🏷️');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [budgetInput, setBudgetInput] = useState(
    category?.monthlyBudgetMinor && category.monthlyBudgetMinor > 0
      ? String(category.monthlyBudgetMinor / Math.pow(10, settings.currencyDecimals))
      : '',
  );

  async function save(budgetMinor: number | null) {
    if (!category) return;
    const trimmedName = name.trim();
    if (!trimmedName) return;
    await categoryRepo.update(category.id, {
      name: trimmedName,
      icon,
      monthlyBudgetMinor: category.type === 'expense' ? budgetMinor : null,
    });
    onClose();
  }

  function handleSave() {
    const trimmed = budgetInput.trim();
    if (category?.type !== 'expense' || !trimmed) {
      void save(null);
      return;
    }
    const minor = parseMoneyToMinor(trimmed, settings.currencyDecimals);
    if (minor !== null && minor > 0) void save(minor);
  }

  async function handleDelete() {
    if (!category) return;
    await categoryRepo.remove(category.id);
    onClose();
  }

  return (
    <AlertDialog isOpen={category !== null} onClose={onClose}>
      <AlertDialogBackdrop />
      <AlertDialogContent>
        <AlertDialogHeader>
          <Heading size="md" bold className="text-foreground">
            {confirmingDelete ? 'Delete category?' : 'Edit category'}
          </Heading>
        </AlertDialogHeader>
        <AlertDialogBody className="py-3">
          {confirmingDelete ? (
            <Text size="sm" className="text-muted-foreground">
              Past entries using this category will remain in your history as Uncategorized.
            </Text>
          ) : (
            <VStack space="md">
              <VStack space="xs">
                <Text size="xs" className="font-medium text-muted-foreground">
                  Icon & Name
                </Text>
                <HStack space="sm" className="items-center">
                  <Pressable
                    onPress={() => setShowEmojiPicker((v) => !v)}
                    accessibilityLabel="Change category emoji"
                    className={`h-11 w-11 items-center justify-center rounded-xl border bg-background ${
                      showEmojiPicker ? 'border-primary' : 'border-border'
                    }`}
                  >
                    <EntityIcon
                      icon={icon}
                      fallbackEmoji="🏷️"
                      iconSize="md"
                      emojiSize="xl"
                    />
                  </Pressable>
                  <Input className="h-11 flex-1 rounded-xl bg-background">
                    <InputField
                      value={name}
                      onChangeText={setName}
                      placeholder="Category name"
                    />
                  </Input>
                </HStack>
              </VStack>

              {showEmojiPicker ? (
                <CategoryIconPicker
                  value={icon}
                  onSelect={(emoji) => {
                    setIcon(emoji);
                    setShowEmojiPicker(false);
                  }}
                />
              ) : null}

              {category?.type === 'expense' ? (
                <VStack space="xs">
                  <Text size="xs" className="font-medium text-muted-foreground">
                    Monthly budget ({settings.currencySymbol})
                  </Text>
                  <Input className="h-11 rounded-xl bg-background">
                    <InputField
                      value={budgetInput}
                      onChangeText={setBudgetInput}
                      keyboardType="decimal-pad"
                      placeholder={`Optional · 0.${'0'.repeat(settings.currencyDecimals)}`}
                    />
                  </Input>
                </VStack>
              ) : null}

              {category?.type === 'expense' && category.monthlyBudgetMinor ? (
                <Box className="items-start">
                  <Button
                    variant="ghost"
                    size="sm"
                    onPress={() => void save(null)}
                    className="px-0"
                  >
                    <ButtonText className="text-destructive">Clear budget</ButtonText>
                  </Button>
                </Box>
              ) : null}
            </VStack>
          )}
        </AlertDialogBody>
        <AlertDialogFooter>
          {confirmingDelete ? (
            <HStack space="sm" className="w-full justify-end">
              <Button
                variant="outline"
                size="sm"
                onPress={() => setConfirmingDelete(false)}
              >
                <ButtonText>Cancel</ButtonText>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onPress={() => void handleDelete()}
              >
                <ButtonText>Delete</ButtonText>
              </Button>
            </HStack>
          ) : (
            <HStack className="w-full items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onPress={() => setConfirmingDelete(true)}
                className="px-2"
              >
                <ButtonText className="text-destructive">Delete</ButtonText>
              </Button>
              <HStack space="sm">
                <Button variant="outline" size="sm" onPress={onClose}>
                  <ButtonText>Cancel</ButtonText>
                </Button>
                <Button size="sm" onPress={handleSave} isDisabled={!name.trim()}>
                  <ButtonText>Save</ButtonText>
                </Button>
              </HStack>
            </HStack>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
