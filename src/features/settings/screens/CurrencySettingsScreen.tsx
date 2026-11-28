import { IconRefresh } from '@tabler/icons-react-native';
import React, { useState } from 'react';

import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from '@/components/ui/button';
import { HStack } from '@/components/ui/hstack';
import { Input, InputField } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { useSettings } from '@/shared/hooks/useSettings';
import { CURRENCY_PRESETS, getDefaultCurrencyDecimals } from '@/shared/utils/currency';

import { SettingsGroup, SettingsHeader, SettingsRow } from '../components/SettingsList';

export function CurrencySettingsScreen() {
  const { settings, updateSetting, syncExchangeRate, syncingRate } = useSettings();
  const [customPrimary, setCustomPrimary] = useState('');
  const [customSecondary, setCustomSecondary] = useState('');
  const [rateDraft, setRateDraft] = useState<string | null>(null);
  const rateInput = rateDraft ?? String(settings.exchangeRate);

  async function applyCurrency(kind: 'primary' | 'secondary', raw: string) {
    const symbol = raw.trim();
    if (!symbol) return;
    const isPrimary = kind === 'primary';
    await updateSetting(
      isPrimary ? 'currency_symbol' : 'secondary_currency_symbol',
      symbol,
    );
    await updateSetting(
      isPrimary ? 'currency_decimals' : 'secondary_currency_decimals',
      String(getDefaultCurrencyDecimals(symbol)),
    );
    const base = isPrimary ? symbol : settings.currencySymbol;
    const target = isPrimary ? settings.secondaryCurrencySymbol : symbol;
    if (target) void syncExchangeRate(base, target);
  }

  async function handleToggleDualCurrency(enabled: boolean) {
    if (!enabled) {
      await updateSetting('secondary_currency_symbol', '');
      return;
    }
    const fallback = settings.currencySymbol === 'AED' ? '₱' : 'AED';
    await applyCurrency('secondary', fallback);
  }

  async function handleSaveManualRate() {
    const parsed = Number.parseFloat(rateInput.trim());
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    await updateSetting('exchange_rate', String(parsed));
    await updateSetting('exchange_rate_updated_at', new Date().toISOString());
    setRateDraft(null);
  }

  const lastUpdatedFooter = settings.exchangeRateUpdatedAt
    ? `Last synced ${new Date(settings.exchangeRateUpdatedAt).toLocaleString()}`
    : undefined;

  function renderCurrencyGroup(
    kind: 'primary' | 'secondary',
    title: string,
    selected: string,
    customValue: string,
    setCustomValue: (val: string) => void,
    placeholder: string,
    actionLabel: string,
  ) {
    return (
      <SettingsGroup title={title}>
        {CURRENCY_PRESETS.map(({ code, symbol, label }) => (
          <SettingsRow
            key={code}
            label={label}
            selected={selected === symbol || selected === code}
            onPress={() => void applyCurrency(kind, symbol)}
          />
        ))}
        <Box className="px-4 py-3">
          <HStack space="sm" className="items-center">
            <Input className="h-10 flex-1 rounded-xl bg-background">
              <InputField
                value={customValue}
                onChangeText={setCustomValue}
                placeholder={placeholder}
                maxLength={6}
              />
            </Input>
            <Button
              size="sm"
              variant={kind === 'primary' ? 'default' : 'outline'}
              onPress={() => {
                void applyCurrency(kind, customValue);
                setCustomValue('');
              }}
              isDisabled={!customValue.trim()}
              className="h-10 rounded-xl px-4"
            >
              <ButtonText>{actionLabel}</ButtonText>
            </Button>
          </HStack>
        </Box>
      </SettingsGroup>
    );
  }

  return (
    <ScreenContainer scrollable contentClassName="gap-5">
      <SettingsHeader title="Currency" />

      {renderCurrencyGroup(
        'primary',
        'Primary Currency',
        settings.currencySymbol,
        customPrimary,
        setCustomPrimary,
        'Custom code (e.g. SGD)',
        'Apply',
      )}

      <SettingsGroup title="Dual Currency">
        <SettingsRow
          label="Show Secondary Currency"
          subtitle="Convert and display amounts across all screens"
          trailing={
            <Switch
              value={Boolean(settings.secondaryCurrencySymbol)}
              onValueChange={handleToggleDualCurrency}
            />
          }
        />
      </SettingsGroup>

      {settings.secondaryCurrencySymbol ? (
        <>
          {renderCurrencyGroup(
            'secondary',
            'Secondary Currency',
            settings.secondaryCurrencySymbol,
            customSecondary,
            setCustomSecondary,
            'Custom code (e.g. PHP)',
            'Set',
          )}

          <SettingsGroup title="Exchange Rate" footer={lastUpdatedFooter}>
            <SettingsRow
              label={`1 ${settings.currencySymbol} = ${settings.exchangeRate.toFixed(2)} ${settings.secondaryCurrencySymbol}`}
              trailing={
                <Button
                  size="sm"
                  variant="outline"
                  onPress={() => void syncExchangeRate()}
                  isDisabled={syncingRate}
                  className="h-8 rounded-lg px-2.5"
                >
                  {syncingRate ? (
                    <ButtonSpinner />
                  ) : (
                    <ButtonIcon as={IconRefresh} />
                  )}
                  <ButtonText>
                    {syncingRate ? 'Syncing...' : 'Refresh'}
                  </ButtonText>
                </Button>
              }
            />
            <Box className="px-4 py-3">
              <HStack space="sm" className="items-center">
                <Text size="xs" className="font-medium text-muted-foreground">
                  Manual
                </Text>
                <Input className="h-10 flex-1 rounded-xl bg-background">
                  <InputField
                    value={rateInput}
                    onChangeText={setRateDraft}
                    keyboardType="decimal-pad"
                    placeholder="15.80"
                  />
                </Input>
                <Button
                  size="sm"
                  onPress={handleSaveManualRate}
                  className="h-10 rounded-xl px-4"
                >
                  <ButtonText>Save</ButtonText>
                </Button>
              </HStack>
            </Box>
          </SettingsGroup>
        </>
      ) : null}
    </ScreenContainer>
  );
}
