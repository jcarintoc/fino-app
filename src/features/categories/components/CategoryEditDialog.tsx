import React, { useState } from 'react';

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Button, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Input, InputField } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { useSettings } from '@/shared/hooks/useSettings';
import { parseMoneyToMinor } from '@/shared/utils/money';

import { categoryRepo } from '../api/categoryRepo';
import type { Category } from '../types/category.types';

interface CategoryEditDialogProps {
  category: Category | null;
  onClose: () => void;
}

export function CategoryEditDialog({ category, onClose }: CategoryEditDialogProps) {
  const { settings } = useSettings();
  const [name, setName] = useState(category?.name ?? '');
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

  return (
    <AlertDialog isOpen={category !== null} onClose={onClose}>
      <AlertDialogBackdrop />
      <AlertDialogContent>
        <AlertDialogHeader>
          <Heading size="md" bold className="text-foreground">
            Edit category
          </Heading>
        </AlertDialogHeader>
        <AlertDialogBody className="py-3">
          <VStack space="md">
            <VStack space="xs">
              <Text size="xs" className="font-medium text-muted-foreground">
                Name
              </Text>
              <Input className="h-11 rounded-xl bg-background">
                <InputField
                  value={name}
                  onChangeText={setName}
                  placeholder="Category name"
                />
              </Input>
            </VStack>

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
          </VStack>
        </AlertDialogBody>
        <AlertDialogFooter>
          <HStack space="sm" className="w-full justify-end">
            {category?.type === 'expense' && category.monthlyBudgetMinor ? (
              <Button variant="ghost" size="sm" onPress={() => void save(null)}>
                <ButtonText className="text-destructive">Clear budget</ButtonText>
              </Button>
            ) : null}
            <Button variant="outline" size="sm" onPress={onClose}>
              <ButtonText>Cancel</ButtonText>
            </Button>
            <Button size="sm" onPress={handleSave} isDisabled={!name.trim()}>
              <ButtonText>Save</ButtonText>
            </Button>
          </HStack>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
