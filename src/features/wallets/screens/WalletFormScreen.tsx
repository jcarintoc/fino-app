import { IconX } from '@tabler/icons-react-native';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';

import { Button, ButtonIcon, ButtonSpinner, ButtonText } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
} from '@/components/ui/form-control';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { DEFAULT_ENTITY_COLOR, ICON_MAP, type IconKey } from '@/shared/constants/iconMap';
import { useSettings } from '@/shared/hooks/useSettings';
import { CURRENCY_PRESETS, getDefaultCurrencyDecimals } from '@/shared/utils/currency';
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
  const { settings } = useSettings();

  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('cash');
  const [selectedCurrencyCode, setSelectedCurrencyCode] = useState<string | null>(null);
  const [selectedCurrencyDecimals, setSelectedCurrencyDecimals] = useState<number | null>(null);
  const currencyCode = selectedCurrencyCode ?? settings.currencySymbol;
  const currencyDecimals = selectedCurrencyDecimals ?? settings.currencyDecimals;
  const [customCurrency, setCustomCurrency] = useState('');
  const [initialBalanceText, setInitialBalanceText] = useState('0');
  const [icon, setIcon] = useState<IconKey>('cash');
  const [color, setColor] = useState<string>(DEFAULT_ENTITY_COLOR);
  const [includeInTotal, setIncludeInTotal] = useState(true);
  const [isArchived, setIsArchived] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEditing || !accountId) return;
    walletRepo.getById(accountId).then((wallet) => {
      if (!wallet) return;
      setName(wallet.name);
      setType(wallet.type);
      setSelectedCurrencyCode(wallet.currencyCode);
      setSelectedCurrencyDecimals(wallet.currencyDecimals);
      const major = wallet.initialBalanceMinor / Math.pow(10, wallet.currencyDecimals);
      setInitialBalanceText(String(major));
      if (wallet.icon in ICON_MAP) setIcon(wallet.icon as IconKey);
      setColor(wallet.color);
      setIncludeInTotal(wallet.includeInTotal);
      setIsArchived(wallet.isArchived);
    });
  }, [accountId, isEditing]);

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
          currencyCode,
          currencyDecimals,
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
          currencyCode,
          currencyDecimals,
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
      <HStack className="items-center justify-between">
        <Heading size="xl" bold className="text-foreground">
          {isEditing ? 'Edit Wallet' : 'New Wallet'}
        </Heading>
        <Button
          variant="ghost"
          size="icon"
          onPress={() => router.back()}
          accessibilityLabel="Close"
        >
          <ButtonIcon as={IconX} className="text-muted-foreground" />
        </Button>
      </HStack>

      <FormControl>
        <FormControlLabel>
          <FormControlLabelText className="text-xs font-medium text-muted-foreground">
            Wallet Name
          </FormControlLabelText>
        </FormControlLabel>
        <Input className="h-11 rounded-xl bg-card">
          <InputField
            value={name}
            onChangeText={setName}
            placeholder="e.g. Main Debit"
          />
        </Input>
      </FormControl>

      <VStack space="xs">
        <Text size="xs" className="font-medium text-muted-foreground">
          Type
        </Text>
        <HStack space="xs" className="flex-wrap">
          {ACCOUNT_TYPES.map((item) => {
            const active = type === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setType(item.key)}
                className={`rounded-xl border px-3.5 py-2 data-[active=true]:opacity-80 ${
                  active
                    ? 'border-primary bg-accent'
                    : 'border-border bg-card'
                }`}
              >
                <Text
                  size="xs"
                  bold
                  className="text-foreground"
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </HStack>
      </VStack>

      <VStack space="xs">
        <Text size="xs" className="font-medium text-muted-foreground">
          Currency ({currencyCode})
        </Text>
        <HStack space="xs" className="flex-wrap">
          {CURRENCY_PRESETS.map((preset) => {
            const active = currencyCode === preset.symbol || currencyCode === preset.code;
            return (
              <Pressable
                key={preset.code}
                onPress={() => {
                  setSelectedCurrencyCode(preset.symbol);
                  setSelectedCurrencyDecimals(preset.decimals);
                }}
                className={`rounded-xl border px-3.5 py-2 data-[active=true]:opacity-80 ${
                  active ? 'border-primary bg-accent' : 'border-border bg-card'
                }`}
              >
                <Text size="xs" bold className="text-foreground">
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </HStack>
        <HStack space="sm" className="mt-1 items-center">
          <Input className="h-10 flex-1 rounded-xl bg-card">
            <InputField
              value={customCurrency}
              onChangeText={setCustomCurrency}
              placeholder="Custom code (e.g. SGD)"
              maxLength={6}
            />
          </Input>
          <Button
            size="sm"
            variant="outline"
            isDisabled={!customCurrency.trim()}
            onPress={() => {
              const trimmed = customCurrency.trim().toUpperCase();
              if (!trimmed) return;
              setSelectedCurrencyCode(trimmed);
              setSelectedCurrencyDecimals(getDefaultCurrencyDecimals(trimmed));
              setCustomCurrency('');
            }}
            className="h-10 rounded-xl"
          >
            <ButtonText>Use</ButtonText>
          </Button>
        </HStack>
      </VStack>

      <FormControl>
        <FormControlLabel>
          <FormControlLabelText className="text-xs font-medium text-muted-foreground">
            Starting Balance ({currencyCode})
          </FormControlLabelText>
        </FormControlLabel>
        <Input className="h-11 rounded-xl bg-card">
          <InputField
            value={initialBalanceText}
            onChangeText={setInitialBalanceText}
            keyboardType="decimal-pad"
            placeholder="0.00"
          />
        </Input>
      </FormControl>

      <VStack space="sm">
        <Text size="xs" className="font-medium text-muted-foreground">
          Icon
        </Text>
        <HStack space="xs" className="flex-wrap">
          {WALLET_ICONS.map((key) => {
            const IconComp = ICON_MAP[key];
            const active = icon === key;
            return (
              <Pressable
                key={key}
                onPress={() => setIcon(key)}
                className={`h-11 w-11 items-center justify-center rounded-xl border data-[active=true]:opacity-80 ${
                  active
                    ? 'border-primary bg-primary'
                    : 'border-border bg-card'
                }`}
              >
                <Icon
                  as={IconComp}
                  size="lg"
                  className={active ? 'text-primary-foreground' : 'text-muted-foreground'}
                />
              </Pressable>
            );
          })}
        </HStack>
      </VStack>

      <Card size="sm" className="rounded-2xl p-4">
        <HStack space="md" className="items-center justify-between">
          <VStack className="flex-1 pr-3">
            <Text size="sm" bold className="text-foreground">
              Include in Total Balance
            </Text>
            <Text size="xs" className="text-muted-foreground">
              Turn off for savings or emergency funds
            </Text>
          </VStack>
          <Switch
            value={includeInTotal}
            onValueChange={setIncludeInTotal}
          />
        </HStack>
      </Card>

      {isEditing ? (
        <Card size="sm" className="rounded-2xl p-4">
          <HStack space="md" className="items-center justify-between">
            <VStack className="flex-1 pr-3">
              <Text size="sm" bold className="text-foreground">
                Archive Wallet
              </Text>
              <Text size="xs" className="text-muted-foreground">
                Hides this wallet from quick-log dropdowns
              </Text>
            </VStack>
            <Switch
              value={isArchived}
              onValueChange={setIsArchived}
            />
          </HStack>
        </Card>
      ) : null}

      <Button
        size="lg"
        onPress={handleSave}
        isDisabled={saving || !name.trim()}
        className="h-12 w-full rounded-xl"
      >
        {saving ? <ButtonSpinner /> : null}
        <ButtonText>
          {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Wallet'}
        </ButtonText>
      </Button>
    </ScreenContainer>
  );
}
