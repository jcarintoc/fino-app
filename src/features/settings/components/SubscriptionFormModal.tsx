import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { IconCalendar, IconX } from '@tabler/icons-react-native';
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
import { ChevronDownIcon, Icon } from '@/components/ui/icon';
import { Input, InputField } from '@/components/ui/input';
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
import { getDayLabel, toLocalDateKey } from '@/shared/utils/date';
import { parseMoneyToMinor } from '@/shared/utils/money';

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
      ? String(editingRule.amountMinor / 10 ** editingRule.accountCurrencyDecimals)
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
  const [categoryId, setCategoryId] = useState<string | null>(
    () => editingRule?.categoryId ?? null,
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedWallet = wallets.find((w) => w.id === accountId) ?? null;
  const currencySymbol = selectedWallet?.currencyCode ?? settings.currencySymbol;
  const currencyDecimals = selectedWallet?.currencyDecimals ?? settings.currencyDecimals;

  async function handleSave() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Enter a subscription name.');
      return;
    }
    const amountMinor = parseMoneyToMinor(amountText, currencyDecimals);
    if (!amountMinor || amountMinor <= 0) {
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

    setError(null);
    setSaving(true);
    try {
      const payload = {
        name: trimmedName,
        amountMinor,
        accountId,
        categoryId,
        frequency,
        nextRunAt,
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
                {editingRule ? 'Edit subscription' : 'Add subscription'}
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
                <VStack space="xs">
                  <Text size="xs" className="font-medium text-muted-foreground">
                    Service name
                  </Text>
                  <Input>
                    <InputField
                      value={name}
                      onChangeText={setName}
                      placeholder="Netflix, iCloud, Spotify..."
                      returnKeyType="next"
                    />
                  </Input>
                </VStack>

                <HStack space="sm">
                  <VStack space="xs" className="flex-1">
                    <Text size="xs" className="font-medium text-muted-foreground">
                      Amount ({currencySymbol})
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

                  <VStack space="xs" className="flex-1">
                    <Text size="xs" className="font-medium text-muted-foreground">
                      Billing cycle
                    </Text>
                    <Select
                      selectedValue={frequency}
                      initialLabel={
                        RECURRING_FREQUENCIES.find((f) => f.key === frequency)?.label ??
                        'Monthly'
                      }
                      onValueChange={(val) => setFrequency(val as RecurringFrequency)}
                    >
                      <SelectTrigger variant="outline" size="md">
                        <SelectInput placeholder="Cycle" />
                        <SelectIcon className="mr-3" as={ChevronDownIcon} />
                      </SelectTrigger>
                      <SelectPortal>
                        <SelectBackdrop />
                        <SelectContent>
                          <SelectDragIndicatorWrapper>
                            <SelectDragIndicator />
                          </SelectDragIndicatorWrapper>
                          {RECURRING_FREQUENCIES.map((freq) => (
                            <SelectItem
                              key={freq.key}
                              label={freq.label}
                              value={freq.key}
                            />
                          ))}
                        </SelectContent>
                      </SelectPortal>
                    </Select>
                  </VStack>
                </HStack>

                <VStack space="xs">
                  <Text size="xs" className="font-medium text-muted-foreground">
                    Next billing date
                  </Text>
                  <Pressable
                    onPress={() => setShowDatePicker((prev) => !prev)}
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
                    {editingRule ? 'Save changes' : 'Add subscription'}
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
