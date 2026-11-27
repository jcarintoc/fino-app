import React, { useState } from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';

import { CategoryManager } from '@/features/categories/components/CategoryManager';
import { Card } from '@/shared/components/Card';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { useSettings } from '@/shared/hooks/useSettings';

const CURRENCY_PRESETS = ['$', 'AED', 'PHP', '€', '£', '¥'];

export function SettingsScreen() {
  const { settings, updateSetting } = useSettings();
  const [customSymbol, setCustomSymbol] = useState('');

  async function handleSelectSymbol(symbol: string) {
    await updateSetting('currency_symbol', symbol);
  }

  async function handleApplyCustom() {
    const trimmed = customSymbol.trim();
    if (!trimmed) return;
    await updateSetting('currency_symbol', trimmed);
    setCustomSymbol('');
  }

  return (
    <ScreenContainer scrollable contentClassName="gap-4">
      <Text className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
        Settings
      </Text>

      <Card className="gap-4">
        <Text className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Currency & Display
        </Text>

        <View className="gap-2">
          <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Currency Symbol ({settings.currencySymbol})
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {CURRENCY_PRESETS.map((sym) => {
              const active = settings.currencySymbol === sym;
              return (
                <Pressable
                  key={sym}
                  onPress={() => handleSelectSymbol(sym)}
                  className={`rounded-xl border px-3.5 py-2 ${
                    active
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                      : 'border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950'
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      active
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    {sym}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View className="mt-1 flex-row gap-2">
            <TextInput
              value={customSymbol}
              onChangeText={setCustomSymbol}
              placeholder="Custom (e.g. SGD)"
              placeholderTextColor="#71717A"
              maxLength={6}
              className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <Pressable
              onPress={handleApplyCustom}
              className="items-center justify-center rounded-xl bg-zinc-900 px-4 py-2 dark:bg-zinc-100"
            >
              <Text className="text-xs font-semibold text-white dark:text-zinc-900">
                Apply
              </Text>
            </Pressable>
          </View>
        </View>

        <View className="flex-row items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <View>
            <Text className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Decimal Places
            </Text>
            <Text className="text-xs text-zinc-500 dark:text-zinc-400">
              Use 0 for currencies like ¥ or 2 for cents
            </Text>
          </View>
          <View className="flex-row rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
            {[0, 2].map((dec) => {
              const active = settings.currencyDecimals === dec;
              return (
                <Pressable
                  key={dec}
                  onPress={() => updateSetting('currency_decimals', String(dec))}
                  className={`rounded-lg px-3 py-1 ${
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
                    {dec}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="flex-row items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <View>
            <Text className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Hide Balances
            </Text>
            <Text className="text-xs text-zinc-500 dark:text-zinc-400">
              Mask wallet and net totals on Home & Wallets
            </Text>
          </View>
          <Switch
            value={settings.hideBalances}
            onValueChange={(val) => updateSetting('hide_balances', val ? '1' : '0')}
            trackColor={{ false: '#D4D4D8', true: '#10B981' }}
          />
        </View>
      </Card>

      <CategoryManager />

      <Card className="gap-1">
        <Text className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Backup & Restore
        </Text>
        <Text className="text-xs text-zinc-500 dark:text-zinc-400">
          Full JSON export and device migration restore will be added in Milestone 5.
        </Text>
      </Card>
    </ScreenContainer>
  );
}
