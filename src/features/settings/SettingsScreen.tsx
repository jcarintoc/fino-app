import React, { useState } from "react";

import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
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

const CURRENCY_PRESETS = ["$", `AED`, "₱", "€", "£", "¥"];
const THEME_MODES: { key: ThemeMode; label: string }[] = [
  { key: "system", label: "System" },
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
];

export function SettingsScreen() {
  const { settings, updateSetting } = useSettings();
  const [customSymbol, setCustomSymbol] = useState("");

  async function handleSelectSymbol(symbol: string) {
    await updateSetting("currency_symbol", symbol);
  }

  async function handleApplyCustom() {
    const trimmed = customSymbol.trim();
    if (!trimmed) return;
    await updateSetting("currency_symbol", trimmed);
    setCustomSymbol("");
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
              Currency Symbol ({settings.currencySymbol})
            </Text>
            <HStack space="xs" className="flex-wrap">
              {CURRENCY_PRESETS.map((sym) => {
                const active = settings.currencySymbol === sym;
                return (
                  <Pressable
                    key={sym}
                    onPress={() => handleSelectSymbol(sym)}
                    className={`rounded-xl border px-3.5 py-2 data-[active=true]:opacity-80 ${
                      active
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background"
                    }`}
                  >
                    <Text
                      size="sm"
                      bold
                      className={active ? "text-primary" : "text-foreground"}
                    >
                      {sym}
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
                onPress={handleApplyCustom}
                isDisabled={!customSymbol.trim()}
                className="h-10 rounded-xl"
              >
                <ButtonText>Apply</ButtonText>
              </Button>
            </HStack>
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
