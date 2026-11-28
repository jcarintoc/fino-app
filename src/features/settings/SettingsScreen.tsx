import { IconRefresh } from "@tabler/icons-react-native";
import React, { useState } from "react";

import { Box } from "@/components/ui/box";
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Divider } from "@/components/ui/divider";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField } from "@/components/ui/input";
import { Pressable } from "@/components/ui/pressable";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { BackupControls } from "@/features/backup/BackupControls";
import { CategoryManager } from "@/features/categories/components/CategoryManager";
import { ScreenContainer } from "@/shared/components/ScreenContainer";
import { type ThemeMode, useSettings } from "@/shared/hooks/useSettings";
import { CURRENCY_PRESETS, getDefaultCurrencyDecimals } from "@/shared/utils/currency";

const THEME_MODES: { key: ThemeMode; label: string }[] = [
  { key: "system", label: "System" },
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
];

export function SettingsScreen() {
  const { settings, updateSetting, syncExchangeRate, syncingRate } = useSettings();
  const [customSymbol, setCustomSymbol] = useState("");
  const [customSecondary, setCustomSecondary] = useState("");
  const [rateDraft, setRateDraft] = useState<string | null>(null);
  const rateInput = rateDraft ?? String(settings.exchangeRate);

  async function applyCurrency(kind: "primary" | "secondary", raw: string) {
    const symbol = raw.trim();
    if (!symbol) return;
    const isPrimary = kind === "primary";
    await updateSetting(isPrimary ? "currency_symbol" : "secondary_currency_symbol", symbol);
    await updateSetting(
      isPrimary ? "currency_decimals" : "secondary_currency_decimals",
      String(getDefaultCurrencyDecimals(symbol)),
    );
    const base = isPrimary ? symbol : settings.currencySymbol;
    const target = isPrimary ? settings.secondaryCurrencySymbol : symbol;
    if (target) void syncExchangeRate(base, target);
  }

  async function handleToggleDualCurrency(enabled: boolean) {
    if (!enabled) {
      await updateSetting("secondary_currency_symbol", "");
      return;
    }
    const fallback = settings.currencySymbol === "AED" ? "₱" : "AED";
    await applyCurrency("secondary", fallback);
  }

  async function handleSaveManualRate() {
    const parsed = Number.parseFloat(rateInput.trim());
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    await updateSetting("exchange_rate", String(parsed));
    await updateSetting("exchange_rate_updated_at", new Date().toISOString());
    setRateDraft(null);
  }

  return (
    <ScreenContainer scrollable contentClassName="gap-4">
      <Heading size="2xl" bold className="text-foreground">
        Settings
      </Heading>

      <Card className="rounded-2xl">
        <VStack space="md">
          <Heading size="md" className="text-foreground">
            Currency & Display
          </Heading>

          <VStack space="sm">
            <Text size="xs" className="font-medium text-muted-foreground">
              Primary Currency ({settings.currencySymbol})
            </Text>
            <HStack space="xs" className="flex-wrap">
              {CURRENCY_PRESETS.map(({ code, symbol }) => {
                const active = settings.currencySymbol === symbol || settings.currencySymbol === code;
                return (
                  <Pressable
                    key={code}
                    onPress={() => void applyCurrency("primary", symbol)}
                    className={`rounded-xl border px-3.5 py-2 data-[active=true]:opacity-80 ${
                      active
                        ? "border-primary bg-accent"
                        : "border-border bg-background"
                    }`}
                  >
                    <Text
                      size="sm"
                      bold
                      className="text-foreground"
                    >
                      {symbol}
                    </Text>
                  </Pressable>
                );
              })}
            </HStack>

            <HStack space="sm" className="mt-1 items-center">
              <Input className="h-10 flex-1 rounded-xl bg-background">
                <InputField
                  value={customSymbol}
                  onChangeText={setCustomSymbol}
                  placeholder="Custom (e.g. SGD)"
                  maxLength={6}
                />
              </Input>
              <Button
                size="default"
                onPress={() => {
                  void applyCurrency("primary", customSymbol);
                  setCustomSymbol("");
                }}
                isDisabled={!customSymbol.trim()}
                className="h-10 rounded-xl"
              >
                <ButtonText>Apply</ButtonText>
              </Button>
            </HStack>
          </VStack>

          <Divider />

          <VStack space="sm">
            <HStack space="md" className="items-center justify-between">
              <VStack className="flex-1">
                <Text size="sm" className="font-medium text-foreground">
                  Dual Currency Display
                </Text>
                <Text size="xs" className="text-muted-foreground">
                  Show converted amounts across all screens
                </Text>
              </VStack>
              <Switch
                value={Boolean(settings.secondaryCurrencySymbol)}
                onValueChange={handleToggleDualCurrency}
              />
            </HStack>

            {settings.secondaryCurrencySymbol ? (
              <VStack space="sm" className="pt-1">
                <Text size="xs" className="font-medium text-muted-foreground">
                  Secondary Currency ({settings.secondaryCurrencySymbol})
                </Text>
                <HStack space="xs" className="flex-wrap">
                  {CURRENCY_PRESETS.map(({ code, symbol }) => {
                    const active =
                      settings.secondaryCurrencySymbol === symbol ||
                      settings.secondaryCurrencySymbol === code;
                    return (
                      <Pressable
                        key={code}
                        onPress={() => void applyCurrency("secondary", symbol)}
                        className={`rounded-xl border px-3.5 py-2 data-[active=true]:opacity-80 ${
                          active
                            ? "border-primary bg-accent"
                            : "border-border bg-background"
                        }`}
                      >
                        <Text size="sm" bold className="text-foreground">
                          {symbol}
                        </Text>
                      </Pressable>
                    );
                  })}
                </HStack>

                <HStack space="sm" className="items-center">
                  <Input className="h-10 flex-1 rounded-xl bg-background">
                    <InputField
                      value={customSecondary}
                      onChangeText={setCustomSecondary}
                      placeholder="Custom (e.g. PHP)"
                      maxLength={6}
                    />
                  </Input>
                  <Button
                    size="default"
                    variant="outline"
                    onPress={() => {
                      void applyCurrency("secondary", customSecondary);
                      setCustomSecondary("");
                    }}
                    isDisabled={!customSecondary.trim()}
                    className="h-10 rounded-xl"
                  >
                    <ButtonText>Set</ButtonText>
                  </Button>
                </HStack>

                <VStack space="xs" className="pt-1">
                  <HStack className="items-center justify-between">
                    <Text size="xs" className="font-medium text-muted-foreground">
                      Rate: 1 {settings.currencySymbol} ={" "}
                      {settings.exchangeRate.toFixed(2)}{" "}
                      {settings.secondaryCurrencySymbol}
                    </Text>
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
                        {syncingRate ? "Syncing..." : "Sync Rate"}
                      </ButtonText>
                    </Button>
                  </HStack>

                  <HStack space="sm" className="items-center">
                    <Input className="h-10 flex-1 rounded-xl bg-background">
                      <InputField
                        value={rateInput}
                        onChangeText={setRateDraft}
                        keyboardType="decimal-pad"
                        placeholder="15.80"
                      />
                    </Input>
                    <Button
                      size="default"
                      onPress={handleSaveManualRate}
                      className="h-10 rounded-xl"
                    >
                      <ButtonText>Save Rate</ButtonText>
                    </Button>
                  </HStack>

                  {settings.exchangeRateUpdatedAt ? (
                    <Text size="2xs" className="text-muted-foreground">
                      Last synced:{" "}
                      {new Date(settings.exchangeRateUpdatedAt).toLocaleString()}
                    </Text>
                  ) : null}
                </VStack>
              </VStack>
            ) : null}
          </VStack>

          <Divider />

          <HStack space="md" className="items-center justify-between">
            <VStack className="flex-1">
              <Text size="sm" className="font-medium text-foreground">
                Decimal Places
              </Text>
              <Text size="xs" className="text-muted-foreground">
                Use 0 for currencies like ¥ or 2 for cents
              </Text>
            </VStack>
            <Box className="rounded-xl bg-muted p-1">
              <HStack space="xs">
                {[0, 2].map((dec) => {
                  const active = settings.currencyDecimals === dec;
                  return (
                    <Pressable
                      key={dec}
                      onPress={() =>
                        updateSetting("currency_decimals", String(dec))
                      }
                      className={`rounded-lg px-3 py-1 ${
                        active
                          ? "border border-border bg-card"
                          : "border border-transparent"
                      }`}
                    >
                      <Text
                        size="xs"
                        bold
                        className={
                          active ? "text-foreground" : "text-muted-foreground"
                        }
                      >
                        {dec}
                      </Text>
                    </Pressable>
                  );
                })}
              </HStack>
            </Box>
          </HStack>

          <Divider />

          <HStack space="md" className="items-center justify-between">
            <VStack className="flex-1">
              <Text size="sm" className="font-medium text-foreground">
                Hide Balances
              </Text>
              <Text size="xs" className="text-muted-foreground">
                Mask wallet and net totals on Home & Wallets
              </Text>
            </VStack>
            <Switch
              value={settings.hideBalances}
              onValueChange={(val) =>
                updateSetting("hide_balances", val ? "1" : "0")
              }
            />
          </HStack>

          <Divider />

          <HStack space="md" className="items-center justify-between">
            <VStack className="flex-1">
              <Text size="sm" className="font-medium text-foreground">
                Appearance
              </Text>
              <Text size="xs" className="text-muted-foreground">
                Switch between System, Light, or Dark
              </Text>
            </VStack>
            <Box className="rounded-xl bg-muted p-1">
              <HStack space="xs">
                {THEME_MODES.map((mode) => {
                  const active = settings.themeMode === mode.key;
                  return (
                    <Pressable
                      key={mode.key}
                      onPress={() => updateSetting("theme_mode", mode.key)}
                      className={`rounded-lg px-2.5 py-1 ${
                        active
                          ? "border border-border bg-card"
                          : "border border-transparent"
                      }`}
                    >
                      <Text
                        size="xs"
                        bold
                        className={
                          active ? "text-foreground" : "text-muted-foreground"
                        }
                      >
                        {mode.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </HStack>
            </Box>
          </HStack>
        </VStack>
      </Card>

      <CategoryManager />

      <BackupControls />
    </ScreenContainer>
  );
}
