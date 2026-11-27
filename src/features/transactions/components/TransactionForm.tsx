import { IconTrash, IconX } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { CategoryGrid } from '@/features/categories/components/CategoryGrid';
import { WalletPicker } from '@/features/wallets/components/WalletPicker';
import { Button } from '@/shared/components/Button';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { useSettings } from '@/shared/hooks/useSettings';
import { parseMoneyToMinor } from '@/shared/utils/money';

import { transactionRepo } from '../api/transactionRepo';
import type { TransactionInput, TransactionType } from '../types/transaction.types';
import { Numpad } from './Numpad';

interface TransactionFormProps {
  transactionId?: string;
}

const TYPES: { key: TransactionType; label: string }[] = [
  { key: 'expense', label: 'Expense' },
  { key: 'income', label: 'Income' },
  { key: 'transfer', label: 'Transfer' },
];

function validateInput(input: TransactionInput): string | null {
  if (input.amountMinor <= 0) return 'Amount must be greater than zero.';
  if (!input.accountId) return 'Select a wallet.';
  if (input.type === 'transfer') {
    if (!input.toAccountId) return 'Select a destination wallet.';
    if (input.toAccountId === input.accountId) return 'Source and destination wallets must be different.';
  } else if (!input.categoryId) {
    return 'Select a category.';
  }
  return null;
}

export function TransactionForm({ transactionId }: TransactionFormProps) {
  const isEditing = Boolean(transactionId);
  const { settings } = useSettings();

  const [type, setType] = useState<TransactionType>('expense');
  const [amountText, setAmountText] = useState('0');
  const [accountId, setAccountId] = useState<string | null>(settings.lastAccountId);
  const [toAccountId, setToAccountId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [transactedAt, setTransactedAt] = useState(() => new Date().toISOString());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!transactionId) return;
    transactionRepo.getById(transactionId).then((txn) => {
      if (!txn) return;
      setType(txn.type);
      setAmountText(String(txn.amountMinor / Math.pow(10, settings.currencyDecimals)));
      setAccountId(txn.accountId);
      setToAccountId(txn.toAccountId);
      setCategoryId(txn.categoryId);
      setNote(txn.note ?? '');
      setTransactedAt(txn.transactedAt);
    });
  }, [transactionId, settings.currencyDecimals]);

  useEffect(() => {
    if (!isEditing && !accountId && settings.lastAccountId) {
      setAccountId(settings.lastAccountId);
    }
  }, [isEditing, accountId, settings.lastAccountId]);

  async function handleSave() {
    const input: TransactionInput = {
      type,
      amountMinor: parseMoneyToMinor(amountText, settings.currencyDecimals) ?? 0,
      accountId: accountId ?? '',
      toAccountId: type === 'transfer' ? toAccountId : null,
      categoryId: type === 'transfer' ? null : categoryId,
      note: note.trim() || null,
      transactedAt,
    };

    const validationError = validateInput(input);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSaving(true);
    try {
      if (transactionId) {
        await transactionRepo.update(transactionId, input);
      } else {
        await transactionRepo.create(input);
      }
      router.back();
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete() {
    if (!transactionId) return;
    Alert.alert('Delete transaction?', 'This will remove the entry and update wallet balances.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await transactionRepo.remove(transactionId);
          router.back();
        },
      },
    ]);
  }

  return (
    <ScreenContainer className="pb-4">
      <View className="flex-row items-center justify-between pb-2">
        <Text className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
          {isEditing ? 'Edit Transaction' : 'Quick Log'}
        </Text>
        <View className="flex-row items-center gap-1">
          {isEditing ? (
            <Pressable onPress={confirmDelete} className="p-2">
              <IconTrash size={20} color="#EF4444" />
            </Pressable>
          ) : null}
          <Pressable onPress={() => router.back()} className="p-2">
            <IconX size={22} color="#71717A" />
          </Pressable>
        </View>
      </View>

      <View className="mb-3 flex-row rounded-xl bg-zinc-200/70 p-1 dark:bg-zinc-800">
        {TYPES.map((item) => {
          const active = type === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => {
                setType(item.key);
                setCategoryId(null);
                setError(null);
              }}
              className={`flex-1 items-center rounded-lg py-1.5 ${
                active ? 'bg-white dark:bg-zinc-900' : ''
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  active
                    ? 'text-zinc-900 dark:text-zinc-100'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View className="mb-3 items-center rounded-2xl border border-zinc-200 bg-white py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <Text className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
          {settings.currencySymbol}
          {amountText}
        </Text>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="gap-3 pb-3">
          <View className="gap-1.5">
            <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {type === 'transfer' ? 'From Wallet' : 'Wallet'}
            </Text>
            <WalletPicker
              selectedId={accountId}
              onSelect={setAccountId}
              autoSelectFirst
            />
          </View>

          {type === 'transfer' ? (
            <View className="gap-1.5">
              <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                To Wallet
              </Text>
              <WalletPicker
                selectedId={toAccountId}
                excludeId={accountId}
                onSelect={setToAccountId}
              />
            </View>
          ) : (
            <View className="gap-1.5">
              <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Category
              </Text>
              <CategoryGrid
                type={type}
                selectedId={categoryId}
                onSelect={setCategoryId}
              />
            </View>
          )}

          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Add a note (optional)"
            placeholderTextColor="#71717A"
            className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </View>
      </ScrollView>

      {error ? (
        <Text className="mb-2 text-center text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </Text>
      ) : null}

      <View className="gap-2.5 pt-1">
        <Numpad
          value={amountText}
          onChange={setAmountText}
          allowDecimal={settings.currencyDecimals > 0}
          maxDecimals={settings.currencyDecimals}
        />
        <Button
          label={saving ? 'Saving...' : 'Save'}
          onPress={handleSave}
          disabled={saving}
        />
      </View>
    </ScreenContainer>
  );
}
