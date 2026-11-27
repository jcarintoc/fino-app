import { IconX } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';

import { Button } from '@/shared/components/Button';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { COLOR_PALETTE, ICON_MAP, type IconKey } from '@/shared/constants/iconMap';
import { useSettings } from '@/shared/hooks/useSettings';
import { parseMoneyToMinor } from '@/shared/utils/money';

import { walletRepo } from '../api/walletRepo';
import type { AccountType } from '../types/wallet.types';

interface WalletFormScreenProps {
  accountId?: string;
}

const ACCOUNT_TYPES: { key: AccountType; label: string }[] = [
  { key: 'cash', label: 'Cash' },
  { key: 'bank', label: 'Bank' },
  { key: 'card', label: 'Card' },
  { key: 'ewallet', label: 'E-Wallet' },
  { key: 'savings', label: 'Savings' },
];

const WALLET_ICONS: IconKey[] = ['cash', 'bank', 'card', 'wallet', 'piggy', 'home'];

export function WalletFormScreen({ accountId }: WalletFormScreenProps) {
  const isEditing = Boolean(accountId && accountId !== 'new');
  const { settings: { currencyDecimals } } = useSettings();

  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('cash');
  const [initialBalanceText, setInitialBalanceText] = useState('0');
  const [icon, setIcon] = useState<IconKey>('cash');
  const [color, setColor] = useState<string>(COLOR_PALETTE[0]);
  const [includeInTotal, setIncludeInTotal] = useState(true);
  const [isArchived, setIsArchived] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEditing || !accountId) return;
    walletRepo.getById(accountId).then((wallet) => {
      if (!wallet) return;
      setName(wallet.name);
      setType(wallet.type);
      const major = wallet.initialBalanceMinor / Math.pow(10, currencyDecimals);
      setInitialBalanceText(String(major));
      if (wallet.icon in ICON_MAP) setIcon(wallet.icon as IconKey);
      setColor(wallet.color);
      setIncludeInTotal(wallet.includeInTotal);
      setIsArchived(wallet.isArchived);
    });
  }, [accountId, isEditing, currencyDecimals]);

  async function handleSave() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const minor = parseMoneyToMinor(initialBalanceText, currencyDecimals) ?? 0;

    setSaving(true);
    try {
      if (isEditing && accountId) {
        await walletRepo.update(accountId, {
          name: trimmed,
          type,
          initialBalanceMinor: minor,
          icon,
          color,
          includeInTotal,
          isArchived,
        });
      } else {
        await walletRepo.create({
          name: trimmed,
          type,
          initialBalanceMinor: minor,
          icon,
          color,
          includeInTotal,
        });
      }
      router.back();
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScreenContainer scrollable contentClassName="gap-4">
      <View className="flex-row items-center justify-between">
        <Text className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          {isEditing ? 'Edit Wallet' : 'New Wallet'}
        </Text>
        <Pressable onPress={() => router.back()} className="p-2">
          <IconX size={22} color="#71717A" />
        </Pressable>
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Wallet Name
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Main Debit"
          placeholderTextColor="#71717A"
          className="rounded-xl border border-zinc-200 bg-white px-3.5 py-3 text-base text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Type
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {ACCOUNT_TYPES.map((item) => {
            const active = type === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setType(item.key)}
                className={`rounded-xl border px-3.5 py-2 ${
                  active
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                    : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    active
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Starting Balance
        </Text>
        <TextInput
          value={initialBalanceText}
          onChangeText={setInitialBalanceText}
          keyboardType="decimal-pad"
          placeholder="0.00"
          placeholderTextColor="#71717A"
          className="rounded-xl border border-zinc-200 bg-white px-3.5 py-3 text-base text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Icon & Color
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {WALLET_ICONS.map((key) => {
            const Icon = ICON_MAP[key];
            const active = icon === key;
            return (
              <Pressable
                key={key}
                onPress={() => setIcon(key)}
                className={`h-11 w-11 items-center justify-center rounded-xl border ${
                  active
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                    : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
                }`}
              >
                <Icon size={20} color={active ? color : '#71717A'} />
              </Pressable>
            );
          })}
        </View>
        <View className="mt-2 flex-row flex-wrap gap-2.5">
          {COLOR_PALETTE.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              className={`h-8 w-8 rounded-full border-2 ${
                color === c ? 'border-zinc-900 dark:border-white' : 'border-transparent'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </View>
      </View>

      <View className="flex-row items-center justify-between rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <View className="flex-1 pr-3">
          <Text className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Include in Total Balance
          </Text>
          <Text className="text-xs text-zinc-500 dark:text-zinc-400">
            Turn off for savings or emergency funds
          </Text>
        </View>
        <Switch
          value={includeInTotal}
          onValueChange={setIncludeInTotal}
          trackColor={{ false: '#D4D4D8', true: '#10B981' }}
        />
      </View>

      {isEditing ? (
        <View className="flex-row items-center justify-between rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <View className="flex-1 pr-3">
            <Text className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Archive Wallet
            </Text>
            <Text className="text-xs text-zinc-500 dark:text-zinc-400">
              Hides this wallet from quick-log dropdowns
            </Text>
          </View>
          <Switch
            value={isArchived}
            onValueChange={setIsArchived}
            trackColor={{ false: '#D4D4D8', true: '#F59E0B' }}
          />
        </View>
      ) : null}

      <Button
        label={saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Wallet'}
        onPress={handleSave}
        disabled={saving || !name.trim()}
      />
    </ScreenContainer>
  );
}
