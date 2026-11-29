import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import {
  IconCalendar,
  IconCheck,
  IconChevronDown,
  IconX,
} from '@tabler/icons-react-native';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable as RNPressable,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Box } from '@/components/ui/box';
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { CategoryGrid } from '@/features/categories/components/CategoryGrid';
import {
  RECURRING_FREQUENCIES,
  recurringRepo,
  type RecurringFrequency,
  type RecurringRule,
} from '@/features/transactions/api/recurringRepo';
import { WalletPicker } from '@/features/wallets/components/WalletPicker';
import { useWallets } from '@/features/wallets/hooks/useWallets';
import { useSettings } from '@/shared/hooks/useSettings';
import { CURRENCY_PRESETS } from '@/shared/utils/currency';
import { getDayLabel, toLocalDateKey } from '@/shared/utils/date';
import { formatMoney, parseMoneyToMinor } from '@/shared/utils/money';

interface SubscriptionFormModalProps {
  editingRule: RecurringRule | null;
  onClose: () => void;
}

export function SubscriptionFormModal({
  editingRule,
  onClose,
}: SubscriptionFormModalProps) {
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const { settings } = useSettings();
  const { wallets } = useWallets();

  const [name, setName] = useState(() => editingRule?.note ?? '');
  const [amountText, setAmountText] = useState(() =>
    editingRule && editingRule.amountMinor > 0
      ? String(editingRule.amountMinor / 10 ** editingRule.currencyDecimals)
      : '',
  );
  const [frequency, setFrequency] = useState<RecurringFrequency>(
    () => editingRule?.frequency ?? 'monthly',
  );
  const [nextRunAt, setNextRunAt] = useState(
    () => editingRule?.nextRunAt ?? new Date().toISOString(),
  );
  const [accountId, setAccountId] = useState<string | null>(
    () => editingRule?.accountId ?? settings.lastAccountId,
  );
  const [selectedCurrencyCode, setSelectedCurrencyCode] = useState<string | null>(
    () => editingRule?.currencyCode ?? null,
  );
  const [selectedCurrencyDecimals, setSelectedCurrencyDecimals] = useState<number | null>(
    () => editingRule?.currencyDecimals ?? null,
  );
  const [categoryId, setCategoryId] = useState<string | null>(
    () => editingRule?.categoryId ?? null,
  );
  const [planType, setPlanType] = useState<'subscription' | 'installment'>(() =>
    editingRule?.totalPayments ? 'installment' : 'subscription',
  );
  const [totalPaymentsText, setTotalPaymentsText] = useState(() =>
    editingRule?.totalPayments ? String(editingRule.totalPayments) : '12',
  );
  const [paidCountText, setPaidCountText] = useState(() =>
    editingRule?.totalPayments ? String(editingRule.paidCount) : '0',
  );
  const [openMenu, setOpenMenu] = useState<'currency' | 'cycle' | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedWallet = wallets.find((w) => w.id === accountId) ?? null;
  const currencyCode =
    selectedCurrencyCode ?? selectedWallet?.currencyCode ?? settings.currencySymbol;
  const currencyDecimals =
    selectedCurrencyDecimals ??
    selectedWallet?.currencyDecimals ??
    settings.currencyDecimals;

  const activeCycleLabel =
    RECURRING_FREQUENCIES.find((f) => f.key === frequency)?.label ?? 'Monthly';
  const activeCurrencyLabel =
    CURRENCY_PRESETS.find(
      (p) => p.symbol === currencyCode || p.code === currencyCode,
    )?.label ?? currencyCode;

  const parsedAmountMinor = parseMoneyToMinor(amountText, currencyDecimals);
  const parsedTotalPayments = Number.parseInt(totalPaymentsText.trim(), 10);
  const parsedPaidCount = paidCountText.trim()
    ? Number.parseInt(paidCountText.trim(), 10)
    : 0;
  const remainingPayments =
    planType === 'installment' &&
    Number.isInteger(parsedTotalPayments) &&
    parsedTotalPayments >= 1 &&
    Number.isInteger(parsedPaidCount) &&
    parsedPaidCount >= 0
      ? Math.max(0, parsedTotalPayments - parsedPaidCount)
      : null;

  async function handleSave() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Enter a name.');
      return;
    }
    if (!parsedAmountMinor || parsedAmountMinor <= 0) {
      setError('Enter a valid amount.');
      return;
    }
    if (!accountId) {
      setError('Select a wallet.');
      return;
    }
    if (!categoryId) {
      setError('Select a category.');
      return;
    }
    if (planType === 'installment') {
      if (!Number.isInteger(parsedTotalPayments) || parsedTotalPayments < 1) {
        setError('Enter total payments (at least 1).');
        return;
      }
      if (
        !Number.isInteger(parsedPaidCount) ||
        parsedPaidCount < 0 ||
        parsedPaidCount > parsedTotalPayments
      ) {
        setError('Already paid must be between 0 and total payments.');
        return;
      }
    }

    setError(null);
    setSaving(true);
    try {
      const payload = {
        name: trimmedName,
        amountMinor: parsedAmountMinor,
        currencyCode,
        currencyDecimals,
        accountId,
        categoryId,
        frequency,
        nextRunAt,
        totalPayments: planType === 'installment' ? parsedTotalPayments : null,
        paidCount: planType === 'installment' ? parsedPaidCount : 0,
      };
      if (editingRule) {
        await recurringRepo.updateSubscription(editingRule.id, payload);
      } else {
        await recurringRepo.createSubscription(payload);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Box className="flex-1 justify-end bg-black/50 sm:justify-center">
          <RNPressable style={StyleSheet.absoluteFill} onPress={onClose} />
          <Box
            style={{
              maxHeight: '88%',
              paddingBottom: Math.max(insets.bottom, 16),
            }}
            className="rounded-t-3xl border border-border bg-background px-5 pt-5 sm:mx-4 sm:rounded-3xl"
          >
            <HStack className="mb-4 items-center justify-between">
              <Heading size="lg" bold className="text-foreground">
                {`${editingRule ? 'Edit' : 'Add'} ${planType}`}
              </Heading>
              <Pressable
                onPress={onClose}
                accessibilityLabel="Close"
                className="h-8 w-8 items-center justify-center rounded-full bg-muted data-[active=true]:opacity-75"
              >
                <Icon as={IconX} size="sm" className="text-foreground" />
              </Pressable>
            </HStack>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <VStack space="md" className="pb-4">
                <HStack space="xs" className="rounded-xl border border-border bg-card p-1">
                  {(['subscription', 'installment'] as const).map((mode) => {
                    const active = planType === mode;
                    return (
                      <Pressable
                        key={mode}
                        onPress={() => setPlanType(mode)}
                        className={`flex-1 items-center rounded-lg py-2 ${
                          active ? 'bg-primary' : 'bg-transparent'
                        }`}
                      >
                        <Text
                          size="xs"
                          bold
                          className={
                            active ? 'text-primary-foreground' : 'text-muted-foreground'
                          }
                        >
                          {mode === 'subscription' ? 'Subscription' : 'Installment'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </HStack>

                <VStack space="xs">
                  <Text size="xs" className="font-medium text-muted-foreground">
                    {planType === 'installment' ? 'Item or plan name' : 'Service name'}
                  </Text>
                  <Input>
                    <InputField
                      value={name}
                      onChangeText={setName}
                      placeholder={
                        planType === 'installment'
                          ? 'MacBook Pro, Phone, Furniture...'
                          : 'Netflix, iCloud, Spotify...'
                      }
                      returnKeyType="next"
                    />
                  </Input>
                </VStack>

                <HStack space="sm">
                  <VStack space="xs" className="flex-1">
                    <Text size="xs" className="font-medium text-muted-foreground">
                      Amount ({currencyCode})
                    </Text>
                    <Input>
                      <InputField
                        value={amountText}
                        onChangeText={setAmountText}
                        placeholder="0.00"
                        keyboardType="decimal-pad"
                      />
                    </Input>
                  </VStack>

                  <VStack space="xs" className="w-32">
                    <Text size="xs" className="font-medium text-muted-foreground">
                      Currency
                    </Text>
                    <Pressable
                      onPress={() =>
                        setOpenMenu((prev) => (prev === 'currency' ? null : 'currency'))
                      }
                      className="h-10 flex-row items-center justify-between rounded-md border border-border bg-card px-3 data-[active=true]:opacity-80"
                    >
                      <Text size="sm" className="font-medium text-foreground" numberOfLines={1}>
                        {activeCurrencyLabel}
                      </Text>
                      <Icon as={IconChevronDown} size="sm" className="text-muted-foreground" />
                    </Pressable>
                  </VStack>
                </HStack>

                {openMenu === 'currency' ? (
                  <VStack className="overflow-hidden rounded-xl border border-border bg-card">
                    {CURRENCY_PRESETS.map((preset) => {
                      const active =
                        currencyCode === preset.symbol || currencyCode === preset.code;
                      return (
                        <Pressable
                          key={preset.code}
                          onPress={() => {
                            setSelectedCurrencyCode(preset.symbol);
                            setSelectedCurrencyDecimals(preset.decimals);
                            setOpenMenu(null);
                          }}
                          className="flex-row items-center justify-between px-3.5 py-2.5 data-[active=true]:bg-accent"
                        >
                          <Text
                            size="sm"
                            className={
                              active ? 'font-semibold text-foreground' : 'text-foreground'
                            }
                          >
                            {preset.label}
                          </Text>
                          {active ? (
                            <Icon as={IconCheck} size="sm" className="text-primary" />
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </VStack>
                ) : null}

                <VStack space="xs">
                  <Text size="xs" className="font-medium text-muted-foreground">
                    Billing cycle
                  </Text>
                  <Pressable
                    onPress={() =>
                      setOpenMenu((prev) => (prev === 'cycle' ? null : 'cycle'))
                    }
                    className="h-10 flex-row items-center justify-between rounded-md border border-border bg-card px-3.5 data-[active=true]:opacity-80"
                  >
                    <Text size="sm" className="font-medium text-foreground">
                      {activeCycleLabel}
                    </Text>
                    <Icon as={IconChevronDown} size="sm" className="text-muted-foreground" />
                  </Pressable>
                  {openMenu === 'cycle' ? (
                    <VStack className="overflow-hidden rounded-xl border border-border bg-card">
                      {RECURRING_FREQUENCIES.map((freq) => {
                        const active = freq.key === frequency;
                        return (
                          <Pressable
                            key={freq.key}
                            onPress={() => {
                              setFrequency(freq.key);
                              setOpenMenu(null);
                            }}
                            className="flex-row items-center justify-between px-3.5 py-2.5 data-[active=true]:bg-accent"
                          >
                            <Text
                              size="sm"
                              className={
                                active ? 'font-semibold text-foreground' : 'text-foreground'
                              }
                            >
                              {freq.label}
                            </Text>
                            {active ? (
                              <Icon as={IconCheck} size="sm" className="text-primary" />
                            ) : null}
                          </Pressable>
                        );
                      })}
                    </VStack>
                  ) : null}
                </VStack>

                {planType === 'installment' ? (
                  <VStack space="xs">
                    <HStack space="sm">
                      <VStack space="xs" className="flex-1">
                        <Text size="xs" className="font-medium text-muted-foreground">
                          Total payments
                        </Text>
                        <Input>
                          <InputField
                            value={totalPaymentsText}
                            onChangeText={setTotalPaymentsText}
                            placeholder="24"
                            keyboardType="number-pad"
                          />
                        </Input>
                      </VStack>
                      <VStack space="xs" className="flex-1">
                        <Text size="xs" className="font-medium text-muted-foreground">
                          Already paid
                        </Text>
                        <Input>
                          <InputField
                            value={paidCountText}
                            onChangeText={setPaidCountText}
                            placeholder="0"
                            keyboardType="number-pad"
                          />
                        </Input>
                      </VStack>
                    </HStack>
                    {remainingPayments !== null && parsedAmountMinor && parsedAmountMinor > 0 ? (
                      <Text size="xs" className="text-muted-foreground">
                        {remainingPayments} {remainingPayments === 1 ? 'payment' : 'payments'} left · Remaining:{' '}
                        {formatMoney(
                          remainingPayments * parsedAmountMinor,
                          currencyCode,
                          currencyDecimals,
                        )}
                      </Text>
                    ) : null}
                  </VStack>
                ) : null}

                <VStack space="xs">
                  <Text size="xs" className="font-medium text-muted-foreground">
                    Next billing date
                  </Text>
                  <Pressable
                    onPress={() => {
                      setOpenMenu(null);
                      setShowDatePicker((prev) => !prev);
                    }}
                    className="flex-row items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5 data-[active=true]:opacity-80"
                  >
                    <HStack space="sm" className="items-center">
                      <Icon as={IconCalendar} size="sm" className="text-muted-foreground" />
                      <Text size="sm" className="font-medium text-foreground">
                        {getDayLabel(toLocalDateKey(nextRunAt))}
                      </Text>
                    </HStack>
                    <Text size="xs" className="text-muted-foreground">
                      Change
                    </Text>
                  </Pressable>
                  {showDatePicker ? (
                    <Box className="mt-1">
                      <DateTimePicker
                        value={new Date(nextRunAt)}
                        mode="date"
                        presentation={Platform.OS === 'android' ? 'dialog' : 'inline'}
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        themeVariant={isDark ? 'dark' : 'light'}
                        onValueChange={(_, picked) => {
                          if (Platform.OS === 'android') setShowDatePicker(false);
                          if (picked) {
                            setNextRunAt((prev) => {
                              const next = new Date(prev);
                              next.setFullYear(
                                picked.getFullYear(),
                                picked.getMonth(),
                                picked.getDate(),
                              );
                              return next.toISOString();
                            });
                          }
                        }}
                        onDismiss={() => setShowDatePicker(false)}
                      />
                      {Platform.OS === 'ios' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onPress={() => setShowDatePicker(false)}
                          className="mt-1 self-end rounded-lg"
                        >
                          <ButtonText>Done</ButtonText>
                        </Button>
                      ) : null}
                    </Box>
                  ) : null}
                </VStack>

                <VStack space="xs">
                  <Text size="xs" className="font-medium text-muted-foreground">
                    Wallet
                  </Text>
                  <WalletPicker
                    selectedId={accountId}
                    onSelect={setAccountId}
                    autoSelectFirst={!editingRule}
                  />
                </VStack>

                <VStack space="xs">
                  <Text size="xs" className="font-medium text-muted-foreground">
                    Category
                  </Text>
                  <CategoryGrid
                    type="expense"
                    selectedId={categoryId}
                    onSelect={setCategoryId}
                  />
                </VStack>

                {error ? (
                  <Text size="xs" className="font-medium text-destructive">
                    {error}
                  </Text>
                ) : null}

                <Button
                  size="lg"
                  onPress={() => void handleSave()}
                  isDisabled={saving}
                  className="mt-1 rounded-2xl"
                >
                  {saving ? <ButtonSpinner /> : null}
                  <ButtonText>
                    {editingRule
                      ? 'Save changes'
                      : planType === 'installment'
                        ? 'Add installment'
                        : 'Add subscription'}
                  </ButtonText>
                </Button>
              </VStack>
            </ScrollView>
          </Box>
        </Box>
      </KeyboardAvoidingView>
    </Modal>
  );
}
