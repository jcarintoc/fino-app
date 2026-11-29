import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import {
  IconAlertCircle,
  IconCalculator,
  IconCalendar,
  IconCheck,
  IconClock,
  IconNote,
  IconTrash,
  IconX,
} from '@tabler/icons-react-native';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, useColorScheme } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ChevronDownIcon, Icon } from '@/components/ui/icon';
import { Input, InputField, InputIcon, InputSlot } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView } from '@/components/ui/scroll-view';
import {
  Select,
  SelectBackdrop,
  SelectContent,
  SelectDragIndicator,
  SelectDragIndicatorWrapper,
  SelectIcon,
  SelectInput,
  SelectItem,
  SelectPortal,
  SelectTrigger,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { CategoryGrid } from '@/features/categories/components/CategoryGrid';
import { WalletPicker } from '@/features/wallets/components/WalletPicker';
import { useWallets } from '@/features/wallets/hooks/useWallets';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { useSettings } from '@/shared/hooks/useSettings';
import { normalizeCurrencyCode } from '@/shared/utils/currency';
import { formatTime, getDayLabel, toLocalDateKey } from '@/shared/utils/date';
import {
  convertBetweenCurrencies,
  formatMoney,
  getCounterpartDisplay,
  parseMoneyToMinor,
} from '@/shared/utils/money';

import {
  RECURRING_FREQUENCIES,
  recurringRepo,
  type RecurringFrequency,
} from '../api/recurringRepo';
import { templateRepo } from '../api/templateRepo';
import { transactionRepo } from '../api/transactionRepo';
import type { TransactionInput, TransactionType } from '../types/transaction.types';
import { Numpad } from './Numpad';
import { TemplateBar } from './TemplateBar';

interface TransactionFormProps {
  transactionId?: string;
  initialType?: TransactionType;
}

const TYPES: { key: TransactionType; label: string }[] = [
  { key: 'expense', label: 'Expense' },
  { key: 'income', label: 'Income' },
  { key: 'transfer', label: 'Transfer' },
];

function validateInput(input: TransactionInput): string | null {
  if (input.amountMinor <= 0) return 'Enter an amount greater than zero.';
  if (!input.accountId) return 'Select a wallet to continue.';
  if (input.type === 'transfer') {
    if (!input.toAccountId) return 'Select a destination wallet.';
    if (input.toAccountId === input.accountId) {
      return 'Source and destination wallets must be different.';
    }
  } else if (!input.categoryId) {
    return 'Select a category to continue.';
  }
  return null;
}

export function TransactionForm({ transactionId, initialType }: TransactionFormProps) {
  const isEditing = Boolean(transactionId);
  const isDark = useColorScheme() === 'dark';
  const { settings } = useSettings();
  const { wallets } = useWallets({ includeArchived: isEditing });
  const insets = useSafeAreaInsets();

  const [type, setType] = useState<TransactionType>(initialType ?? 'expense');
  const [amountText, setAmountText] = useState('0');
  const [toAmountText, setToAmountText] = useState('');
  const [toAmountEdited, setToAmountEdited] = useState(false);
  const [showNumpad, setShowNumpad] = useState(false);
  const [pickerMode, setPickerMode] = useState<'date' | 'time' | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const effectiveAccountId = accountId ?? (isEditing ? null : settings.lastAccountId);
  const [toAccountId, setToAccountId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [transactedAt, setTransactedAt] = useState(() => new Date().toISOString());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [repeatFrequency, setRepeatFrequency] = useState<RecurringFrequency | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const fromWallet = wallets.find((w) => w.id === effectiveAccountId) ?? null;
  const toWallet = wallets.find((w) => w.id === toAccountId) ?? null;
  const activeCurrencySymbol = fromWallet?.currencyCode ?? settings.currencySymbol;
  const activeCurrencyDecimals = fromWallet?.currencyDecimals ?? settings.currencyDecimals;

  const isCrossCurrencyTransfer = Boolean(
    type === 'transfer' &&
      fromWallet &&
      toWallet &&
      normalizeCurrencyCode(fromWallet.currencyCode) !==
        normalizeCurrencyCode(toWallet.currencyCode),
  );

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    if (!transactionId) return;
    transactionRepo.getById(transactionId).then((txn) => {
      if (!txn) return;
      setType(txn.type);
      const srcWallet = wallets.find((w) => w.id === txn.accountId);
      const dstWallet = txn.toAccountId
        ? wallets.find((w) => w.id === txn.toAccountId)
        : null;
      const srcDec = srcWallet?.currencyDecimals ?? settings.currencyDecimals;
      setAmountText(String(txn.amountMinor / Math.pow(10, srcDec)));
      if (txn.toAmountMinor !== null && txn.toAmountMinor !== undefined) {
        const dstDec = dstWallet?.currencyDecimals ?? settings.currencyDecimals;
        setToAmountText(String(txn.toAmountMinor / Math.pow(10, dstDec)));
        setToAmountEdited(true);
      }
      setAccountId(txn.accountId);
      setToAccountId(txn.toAccountId);
      setCategoryId(txn.categoryId);
      setNote(txn.note ?? '');
      setTransactedAt(txn.transactedAt);
    });
  }, [transactionId, settings.currencyDecimals, wallets]);

  const computedToAmountText = (() => {
    if (!isCrossCurrencyTransfer || !fromWallet || !toWallet) return '';
    const srcMinor = parseMoneyToMinor(amountText, fromWallet.currencyDecimals) ?? 0;
    if (srcMinor <= 0) return '';
    const converted = convertBetweenCurrencies(
      srcMinor,
      fromWallet.currencyCode,
      fromWallet.currencyDecimals,
      toWallet.currencyCode,
      toWallet.currencyDecimals,
      settings,
    );
    return converted !== null
      ? (converted / Math.pow(10, toWallet.currencyDecimals)).toFixed(toWallet.currencyDecimals)
      : '';
  })();

  const effectiveToAmountText = toAmountEdited ? toAmountText : computedToAmountText;

  async function handleSave() {
    const parsedToAmount =
      isCrossCurrencyTransfer && toWallet
        ? parseMoneyToMinor(effectiveToAmountText, toWallet.currencyDecimals)
        : null;

    if (isCrossCurrencyTransfer && (!parsedToAmount || parsedToAmount <= 0)) {
      setError('Enter the received amount in the destination currency.');
      return;
    }

    const input: TransactionInput = {
      type,
      amountMinor: parseMoneyToMinor(amountText, activeCurrencyDecimals) ?? 0,
      toAmountMinor: isCrossCurrencyTransfer ? parsedToAmount : null,
      accountId: effectiveAccountId ?? '',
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
        if (repeatFrequency) {
          await recurringRepo.create(input, repeatFrequency, transactedAt);
          await recurringRepo.runDue();
        }
        if (saveAsTemplate) {
          const fallbackLabel = type === 'transfer' ? 'Transfer' : 'Quick Entry';
          await templateRepo.create(note.trim() || fallbackLabel, input);
        }
      }
      router.back();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!transactionId) return;
    setDeleting(true);
    try {
      await transactionRepo.remove(transactionId);
      setShowDeleteDialog(false);
      router.back();
    } finally {
      setDeleting(false);
    }
  }

  const isZeroAmount = amountText === '0' || amountText === '0.';
  const amountColor = isZeroAmount
    ? 'text-muted-foreground'
    : type === 'income'
      ? 'text-primary'
      : type === 'transfer'
        ? 'text-info'
        : 'text-foreground';

  function handleAmountPress() {
    Keyboard.dismiss();
    setShowNumpad((prev) => !prev);
  }

  const parsedAmountMinor = parseMoneyToMinor(amountText, activeCurrencyDecimals) ?? 0;
  const amountCounterpart =
    parsedAmountMinor > 0
      ? getCounterpartDisplay(
          parsedAmountMinor,
          activeCurrencySymbol,
          activeCurrencyDecimals,
          settings,
        )
      : null;

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <HStack className="items-center justify-between pb-3">
          <Heading size="lg" bold className="text-foreground">
            {isEditing ? 'Edit Transaction' : 'Quick Log'}
          </Heading>
          <HStack space="xs" className="items-center">
            {isEditing ? (
              <Button
                variant="ghost"
                size="icon"
                onPress={() => setShowDeleteDialog(true)}
                accessibilityLabel="Delete transaction"
              >
                <ButtonIcon as={IconTrash} className="text-destructive" />
              </Button>
            ) : null}
            <Button
              variant="ghost"
              size="icon"
              onPress={() => router.back()}
              accessibilityLabel="Close"
            >
              <ButtonIcon as={IconX} className="text-muted-foreground" />
            </Button>
          </HStack>
        </HStack>

        <Box className="mb-3 rounded-full bg-muted p-1">
          <HStack space="xs">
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
                  className={`flex-1 items-center rounded-full py-2 ${
                    active ? 'bg-primary' : 'bg-transparent'
                  }`}
                >
                  <Text
                    size="xs"
                    bold={active}
                    className={active ? 'text-primary-foreground' : 'text-muted-foreground'}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </HStack>
        </Box>

        {!isEditing ? (
          <TemplateBar
            onApply={(tpl) => {
              setType(tpl.type);
              setAccountId(tpl.accountId);
              setToAccountId(tpl.toAccountId);
              setCategoryId(tpl.categoryId);
              setNote(tpl.note ?? '');
              setAmountText(
                String(tpl.amountMinor / Math.pow(10, tpl.accountCurrencyDecimals)),
              );
              if (tpl.toAmountMinor !== null) {
                const dstWallet = wallets.find((w) => w.id === tpl.toAccountId);
                const dstDec = dstWallet?.currencyDecimals ?? settings.currencyDecimals;
                setToAmountText(String(tpl.toAmountMinor / Math.pow(10, dstDec)));
                setToAmountEdited(true);
              } else {
                setToAmountText('');
                setToAmountEdited(false);
              }
              setError(null);
            }}
          />
        ) : null}

        <Pressable
          onPress={handleAmountPress}
          accessibilityRole="button"
          accessibilityLabel="Enter amount"
          className={`mb-4 rounded-2xl border bg-card px-4 py-4 data-[active=true]:opacity-90 ${
            showNumpad ? 'border-primary' : 'border-border'
          }`}
        >
          <HStack className="items-center justify-between">
            <VStack>
              <HStack space="xs" className="items-baseline">
                <Text size="xl" bold className="text-muted-foreground">
                  {activeCurrencySymbol}
                </Text>
                <Heading size="4xl" bold className={`tabular-nums tracking-tight ${amountColor}`}>
                  {amountText}
                </Heading>
              </HStack>
              {amountCounterpart ? (
                <Text size="xs" className="mt-0.5 tabular-nums text-muted-foreground">
                  ≈ {formatMoney(amountCounterpart.minor, amountCounterpart.symbol, amountCounterpart.decimals)}
                </Text>
              ) : null}
            </VStack>
            <HStack
              space="xs"
              className={`items-center rounded-lg px-2.5 py-1.5 ${
                showNumpad ? 'bg-primary/10' : 'bg-muted'
              }`}
            >
              <Icon
                as={showNumpad ? IconCheck : IconCalculator}
                size="xs"
                className={showNumpad ? 'text-primary' : 'text-muted-foreground'}
              />
              <Text
                size="xs"
                className={`font-medium ${
                  showNumpad ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                {showNumpad ? 'Done' : 'Amount'}
              </Text>
            </HStack>
          </HStack>
        </Pressable>

        <ScrollView
          ref={scrollViewRef}
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <VStack space="lg" className="pb-4">
            <VStack space="xs">
              <Text size="xs" className="font-medium text-muted-foreground">
                {type === 'transfer' ? 'From Wallet' : 'Wallet'}
              </Text>
              <WalletPicker
                selectedId={effectiveAccountId}
                onSelect={(id) => {
                  setAccountId(id);
                  setError(null);
                }}
                autoSelectFirst
              />
            </VStack>

            {type === 'transfer' ? (
              <VStack space="md">
                <VStack space="xs">
                  <Text size="xs" className="font-medium text-muted-foreground">
                    To Wallet
                  </Text>
                  <WalletPicker
                    selectedId={toAccountId}
                    excludeId={effectiveAccountId}
                    onSelect={(id) => {
                      setToAccountId(id);
                      setToAmountEdited(false);
                      setError(null);
                    }}
                  />
                </VStack>

                {isCrossCurrencyTransfer && toWallet ? (
                  <VStack space="xs">
                    <Text size="xs" className="font-medium text-muted-foreground">
                      Received Amount ({toWallet.currencyCode})
                    </Text>
                    <Input className="h-11 rounded-xl bg-card">
                      <InputField
                        value={effectiveToAmountText}
                        onChangeText={(val) => {
                          setToAmountEdited(true);
                          setToAmountText(val);
                          if (error) setError(null);
                        }}
                        onFocus={() => setShowNumpad(false)}
                        keyboardType="decimal-pad"
                        placeholder="0.00"
                      />
                    </Input>
                    <Text size="2xs" className="text-muted-foreground">
                      Auto-calculated from synced rate; edit to match exact payout after fees.
                    </Text>
                  </VStack>
                ) : null}
              </VStack>
            ) : (
              <VStack space="xs">
                <Text size="xs" className="font-medium text-muted-foreground">
                  Category
                </Text>
                <CategoryGrid
                  type={type}
                  selectedId={categoryId}
                  onSelect={(id) => {
                    setCategoryId(id);
                    setError(null);
                  }}
                />
              </VStack>
            )}

            <VStack space="xs">
              <Text size="xs" className="font-medium text-muted-foreground">
                Note
              </Text>
              <Input className="h-11 rounded-xl bg-card">
                <InputSlot>
                  <InputIcon as={IconNote} className="text-muted-foreground" />
                </InputSlot>
                <InputField
                  value={note}
                  onChangeText={setNote}
                  onFocus={() => {
                    setShowNumpad(false);
                    requestAnimationFrame(() => {
                      scrollViewRef.current?.scrollToEnd({ animated: true });
                    });
                  }}
                  placeholder="Add a note (optional)"
                  returnKeyType="done"
                />
              </Input>
            </VStack>

            <VStack space="sm">
              <Text size="xs" className="font-medium text-muted-foreground">
                Date & Time
              </Text>

              <HStack space="xs">
                {(
                  [
                    { label: 'Today', offset: 0 },
                    { label: 'Yesterday', offset: -1 },
                  ] as const
                ).map((preset) => {
                  const target = new Date();
                  target.setDate(target.getDate() + preset.offset);
                  const active =
                    toLocalDateKey(transactedAt) === toLocalDateKey(target.toISOString());

                  return (
                    <Pressable
                      key={preset.label}
                      onPress={() => {
                        setShowNumpad(false);
                        setTransactedAt((prev) => {
                          const cur = new Date(prev);
                          const next = new Date();
                          next.setDate(next.getDate() + preset.offset);
                          next.setHours(cur.getHours(), cur.getMinutes(), 0, 0);
                          return next.toISOString();
                        });
                      }}
                      className={`rounded-full border px-4 py-2 ${
                        active
                          ? 'border-primary bg-primary'
                          : 'border-border bg-card'
                      }`}
                    >
                      <Text
                        size="xs"
                        bold={active}
                        className={active ? 'text-primary-foreground' : 'text-foreground'}
                      >
                        {preset.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </HStack>

              <HStack space="sm">
                {(
                  [
                    {
                      mode: 'date' as const,
                      label: 'Date',
                      icon: IconCalendar,
                      value: getDayLabel(toLocalDateKey(transactedAt)),
                    },
                    {
                      mode: 'time' as const,
                      label: 'Time',
                      icon: IconClock,
                      value: formatTime(transactedAt),
                    },
                  ] as const
                ).map((item) => (
                  <Pressable
                    key={item.mode}
                    onPress={() => {
                      Keyboard.dismiss();
                      setShowNumpad(false);
                      setPickerMode((prev) => (prev === item.mode ? null : item.mode));
                    }}
                    className="flex-1 flex-row items-center justify-between rounded-full border border-border bg-card px-4 py-2.5 data-[active=true]:bg-muted"
                  >
                    <HStack space="sm" className="items-center">
                      <Icon as={item.icon} size="md" className="text-foreground" />
                      <Text size="xs" className="font-medium text-foreground">
                        {item.value}
                      </Text>
                    </HStack>
                    <Text size="2xs" className="text-muted-foreground">
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </HStack>

              {pickerMode !== null ? (
                <Box className="mt-1">
                  <DateTimePicker
                    value={new Date(transactedAt)}
                    mode={pickerMode}
                    presentation={Platform.OS === 'android' ? 'dialog' : 'inline'}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    themeVariant={isDark ? 'dark' : 'light'}
                    onValueChange={(_, picked) => {
                      if (Platform.OS === 'android') {
                        setPickerMode(null);
                      }
                      if (picked) {
                        setTransactedAt((prev) => {
                          const next = new Date(prev);
                          if (pickerMode === 'date') {
                            next.setFullYear(
                              picked.getFullYear(),
                              picked.getMonth(),
                              picked.getDate(),
                            );
                          } else {
                            next.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
                          }
                          return next.toISOString();
                        });
                      }
                    }}
                    onDismiss={() => setPickerMode(null)}
                  />
                  {Platform.OS === 'ios' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onPress={() => setPickerMode(null)}
                      className="mt-1 self-end rounded-lg"
                    >
                      <ButtonText>Done</ButtonText>
                    </Button>
                  ) : null}
                </Box>
              ) : null}
            </VStack>

            {!isEditing ? (
              <VStack space="sm">
                <HStack className="items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5">
                  <VStack className="flex-1 pr-3">
                    <Text size="xs" className="font-medium text-foreground">
                      Repeat
                    </Text>
                    <Text size="2xs" className="text-muted-foreground">
                      Automatically log on schedule
                    </Text>
                  </VStack>
                  <Select
                    selectedValue={repeatFrequency ?? 'off'}
                    initialLabel={
                      repeatFrequency
                        ? RECURRING_FREQUENCIES.find((f) => f.key === repeatFrequency)?.label
                        : 'Off'
                    }
                    onValueChange={(val) =>
                      setRepeatFrequency(val === 'off' ? null : (val as RecurringFrequency))
                    }
                    className="w-36"
                  >
                    <SelectTrigger variant="outline" size="md">
                      <SelectInput placeholder="Select option" />
                      <SelectIcon className="mr-3" as={ChevronDownIcon} />
                    </SelectTrigger>
                    <SelectPortal>
                      <SelectBackdrop />
                      <SelectContent>
                        <SelectDragIndicatorWrapper>
                          <SelectDragIndicator />
                        </SelectDragIndicatorWrapper>
                        <SelectItem label="Off" value="off" />
                        {RECURRING_FREQUENCIES.map((freq) => (
                          <SelectItem key={freq.key} label={freq.label} value={freq.key} />
                        ))}
                      </SelectContent>
                    </SelectPortal>
                  </Select>
                </HStack>

                <HStack className="items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5">
                  <VStack className="flex-1 pr-3">
                    <Text size="xs" className="font-medium text-foreground">
                      Save as quick template
                    </Text>
                    <Text size="2xs" className="text-muted-foreground">
                      Pin for 1-tap logging next time
                    </Text>
                  </VStack>
                  <Switch
                    value={saveAsTemplate}
                    onValueChange={setSaveAsTemplate}
                  />
                </HStack>
              </VStack>
            ) : null}
          </VStack>
        </ScrollView>

        <VStack
          space="sm"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
          className="border-t border-border bg-background pt-3"
        >
          {error ? (
            <HStack space="xs" className="items-center px-1">
              <Icon as={IconAlertCircle} size="xs" className="text-destructive" />
              <Text size="xs" className="flex-1 text-destructive">
                {error}
              </Text>
            </HStack>
          ) : null}

          {showNumpad ? (
            <Animated.View
              entering={FadeInDown.duration(180)}
              exiting={FadeOutDown.duration(140)}
            >
              <Numpad
                value={amountText}
                onChange={(next) => {
                  setAmountText(next);
                  if (error) setError(null);
                }}
                allowDecimal={activeCurrencyDecimals > 0}
                maxDecimals={activeCurrencyDecimals}
              />
            </Animated.View>
          ) : null}

          <Button
            size="lg"
            onPress={handleSave}
            isDisabled={saving}
            className="h-12 w-full rounded-xl"
          >
            {saving ? <ButtonSpinner /> : null}
            <ButtonText>{saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Save'}</ButtonText>
          </Button>
        </VStack>
      </KeyboardAvoidingView>

      <AlertDialog isOpen={showDeleteDialog} onClose={() => setShowDeleteDialog(false)}>
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading size="lg" className="text-foreground">
              Delete transaction?
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="mt-2 mb-4">
            <Text size="sm" className="text-muted-foreground">
              This removes the entry and updates your wallet balances.
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button
              variant="outline"
              size="sm"
              onPress={() => setShowDeleteDialog(false)}
              isDisabled={deleting}
            >
              <ButtonText>Cancel</ButtonText>
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onPress={handleDelete}
              isDisabled={deleting}
            >
              {deleting ? <ButtonSpinner /> : null}
              <ButtonText>{deleting ? 'Deleting...' : 'Delete'}</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ScreenContainer>
  );
}
