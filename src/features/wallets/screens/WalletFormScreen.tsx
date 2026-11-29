import { IconPhoto, IconTrash, IconX } from "@tabler/icons-react-native";
import * as Crypto from "expo-crypto";
import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import { router } from "expo-router";
import { useEffect, useState } from "react";

import { Box } from "@/components/ui/box";
import { runWithBiometricLockSuppressed } from "@/shared/components/BiometricGate";
import {
  Button,
  ButtonIcon,
  ButtonSpinner,
  ButtonText,
} from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField } from "@/components/ui/input";
import { Pressable } from "@/components/ui/pressable";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { EntityIcon } from "@/shared/components/EntityIcon";
import { ScreenContainer } from "@/shared/components/ScreenContainer";
import { DEFAULT_ENTITY_COLOR, ICON_MAP } from "@/shared/constants/iconMap";
import { useSettings } from "@/shared/hooks/useSettings";
import { CARD_COLOR_PRESETS, isValidHexColor } from "@/shared/utils/cardColors";
import {
  CURRENCY_PRESETS,
  getDefaultCurrencyDecimals,
} from "@/shared/utils/currency";
import { formatMoney, parseMoneyToMinor } from "@/shared/utils/money";

import { walletRepo } from "../api/walletRepo";
import { WalletCard } from "../components/WalletCard";
import type { AccountType, WalletWithBalance } from "../types/wallet.types";

interface WalletFormScreenProps {
  accountId?: string;
}

const ACCOUNT_TYPES: { key: AccountType; label: string }[] = [
  { key: "cash", label: "Cash" },
  { key: "bank", label: "Bank" },
  { key: "card", label: "Card" },
  { key: "ewallet", label: "E-Wallet" },
  { key: "savings", label: "Savings" },
];

const WALLET_EMOJIS = [
  "💳",
  "🏦",
  "💵",
  "🪙",
  "💰",
  "🇦🇪",
  "🇵🇭",
  "🇺🇸",
  "🛍️",
  "✈️",
  "🏠",
  "📱",
];

export function WalletFormScreen({ accountId }: WalletFormScreenProps) {
  const isEditing = Boolean(accountId && accountId !== "new");
  const { settings } = useSettings();

  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("cash");
  const [selectedCurrencyCode, setSelectedCurrencyCode] = useState<
    string | null
  >(null);
  const [selectedCurrencyDecimals, setSelectedCurrencyDecimals] = useState<
    number | null
  >(null);
  const currencyCode = selectedCurrencyCode ?? settings.currencySymbol;
  const currencyDecimals =
    selectedCurrencyDecimals ?? settings.currencyDecimals;
  const [customCurrency, setCustomCurrency] = useState("");
  const [initialBalanceText, setInitialBalanceText] = useState("0");
  const [loadedInitialMinor, setLoadedInitialMinor] = useState(0);
  const [loadedCurrentMinor, setLoadedCurrentMinor] = useState<number | null>(
    null,
  );
  const [icon, setIcon] = useState("💳");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [color, setColor] = useState<string>(DEFAULT_ENTITY_COLOR);
  const [customColorHex, setCustomColorHex] = useState("");
  const [skinUri, setSkinUri] = useState<string | null>(null);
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
      setLoadedInitialMinor(wallet.initialBalanceMinor);
      setLoadedCurrentMinor(wallet.currentBalanceMinor);
      const major =
        wallet.initialBalanceMinor / Math.pow(10, wallet.currencyDecimals);
      setInitialBalanceText(String(major));
      setIcon(wallet.icon || "💳");
      setColor(wallet.color);
      setSkinUri(wallet.skinUri);
      setIncludeInTotal(wallet.includeInTotal);
      setIsArchived(wallet.isArchived);
    });
  }, [accountId, isEditing]);

  async function handlePickSkin() {
    const result = await runWithBiometricLockSuppressed(() =>
      DocumentPicker.getDocumentAsync({
        type: ["image/*"],
        copyToCacheDirectory: true,
      }),
    );
    if (result.canceled || !result.assets[0]) return;

    const skinsDir = new Directory(Paths.document, "wallet-skins");
    if (!skinsDir.exists) {
      skinsDir.create({ intermediates: true });
    }
    const destFile = new File(skinsDir, `${Crypto.randomUUID()}.jpg`);
    new File(result.assets[0].uri).copy(destFile);
    setSkinUri(destFile.uri);
  }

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
          skinUri,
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
          skinUri,
          includeInTotal,
        });
      }
      router.back();
    } finally {
      setSaving(false);
    }
  }

  const parsedInitialMinor =
    parseMoneyToMinor(initialBalanceText, currencyDecimals) ?? 0;
  const previewCurrentMinor =
    loadedCurrentMinor !== null
      ? loadedCurrentMinor + (parsedInitialMinor - loadedInitialMinor)
      : parsedInitialMinor;

  const previewWallet: WalletWithBalance = {
    id: accountId ?? "preview",
    name: name.trim() || "Card Preview",
    type,
    currencyCode,
    currencyDecimals,
    initialBalanceMinor: parsedInitialMinor,
    currentBalanceMinor: previewCurrentMinor,
    icon,
    color,
    skinUri,
    includeInTotal,
    isArchived,
    createdAt: "",
    updatedAt: "",
  };

  return (
    <ScreenContainer scrollable contentClassName="gap-4">
      <HStack className="items-center justify-between">
        <Heading size="xl" bold className="text-foreground">
          {isEditing ? "Edit Wallet" : "New Wallet"}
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

      <WalletCard wallet={previewWallet} settings={settings} />

      <HStack space="sm">
        <Button
          variant="outline"
          size="sm"
          onPress={() => void handlePickSkin()}
          className="flex-1 rounded-xl"
        >
          <ButtonIcon as={IconPhoto} />
          <ButtonText>
            {skinUri ? "Change Card Image" : "Upload Card Image"}
          </ButtonText>
        </Button>
        {skinUri ? (
          <Button
            variant="outline"
            size="sm"
            onPress={() => setSkinUri(null)}
            className="rounded-xl"
          >
            <ButtonIcon as={IconTrash} className="text-destructive" />
            <ButtonText className="text-destructive">Remove</ButtonText>
          </Button>
        ) : null}
      </HStack>

      <FormControl>
        <FormControlLabel>
          <FormControlLabelText className="text-xs font-medium text-muted-foreground">
            Wallet Name
          </FormControlLabelText>
        </FormControlLabel>
        <HStack space="sm" className="items-center">
          <Pressable
            onPress={() => setShowEmojiPicker((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel="Choose wallet emoji"
            className={`h-11 w-11 items-center justify-center rounded-xl border data-[active=true]:opacity-80 ${
              showEmojiPicker ? "border-primary bg-accent" : "border-border bg-card"
            }`}
          >
            <EntityIcon icon={icon} iconSize="lg" emojiSize="xl" />
          </Pressable>
          <Input className="h-11 flex-1 rounded-xl bg-card">
            <InputField
              value={name}
              onChangeText={setName}
              placeholder="e.g. Main Debit"
            />
          </Input>
        </HStack>

        {showEmojiPicker ? (
          <Card size="sm" className="mt-2 gap-2.5 rounded-2xl p-3">
            <Box className="flex-row flex-wrap gap-2">
              {WALLET_EMOJIS.map((emoji) => {
                const active = icon === emoji;
                return (
                  <Pressable
                    key={emoji}
                    onPress={() => {
                      setIcon(emoji);
                      setShowEmojiPicker(false);
                    }}
                    className={`h-10 w-10 items-center justify-center rounded-xl border ${
                      active ? "border-primary bg-accent" : "border-border bg-background"
                    }`}
                  >
                    <Text size="lg">{emoji}</Text>
                  </Pressable>
                );
              })}
            </Box>
            <Input className="h-10 rounded-xl bg-background">
              <InputField
                value={icon in ICON_MAP || WALLET_EMOJIS.includes(icon) ? "" : icon}
                onChangeText={(val) => {
                  if (val) setIcon(val);
                }}
                placeholder="Or pick any emoji from keyboard..."
                maxLength={4}
              />
            </Input>
          </Card>
        ) : null}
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
                  active ? "border-primary bg-accent" : "border-border bg-card"
                }`}
              >
                <Text size="xs" bold className="text-foreground">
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
            const active =
              currencyCode === preset.symbol || currencyCode === preset.code;
            return (
              <Pressable
                key={preset.code}
                onPress={() => {
                  setSelectedCurrencyCode(preset.symbol);
                  setSelectedCurrencyDecimals(preset.decimals);
                }}
                className={`rounded-xl border px-3.5 py-2 data-[active=true]:opacity-80 ${
                  active ? "border-primary bg-accent" : "border-border bg-card"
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
              setCustomCurrency("");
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
        {isEditing && loadedCurrentMinor !== null ? (
          <Text size="2xs" className="mt-1 text-muted-foreground">
            Current balance: {formatMoney(previewCurrentMinor, currencyCode, currencyDecimals)}
          </Text>
        ) : null}
      </FormControl>

      <VStack space="sm">
        <Text size="xs" className="font-medium text-muted-foreground">
          Card Color
        </Text>
        <HStack space="xs" className="flex-wrap">
          {CARD_COLOR_PRESETS.map((preset) => {
            const active = color.toUpperCase() === preset.key.toUpperCase();
            return (
              <Pressable
                key={preset.key}
                onPress={() => setColor(preset.key)}
                className={`flex-row items-center gap-2 rounded-xl border px-3 py-2 data-[active=true]:opacity-80 ${
                  active ? "border-primary bg-accent" : "border-border bg-card"
                }`}
              >
                <Box
                  style={
                    preset.key !== "default"
                      ? { backgroundColor: preset.key }
                      : undefined
                  }
                  className={`h-4 w-4 rounded-full border border-border ${
                    preset.key !== "default" ? "" : "bg-card"
                  }`}
                />
                <Text size="xs" bold className="text-foreground">
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </HStack>
        <HStack space="sm" className="items-center">
          <Input className="h-10 flex-1 rounded-xl bg-card">
            <InputField
              value={customColorHex}
              onChangeText={setCustomColorHex}
              placeholder="Custom hex (e.g. #1E3A8A)"
              maxLength={7}
            />
          </Input>
          <Button
            size="sm"
            variant="outline"
            isDisabled={!isValidHexColor(customColorHex)}
            onPress={() => {
              setColor(customColorHex.trim().toUpperCase());
              setCustomColorHex("");
            }}
            className="h-10 rounded-xl"
          >
            <ButtonText>Apply</ButtonText>
          </Button>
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
          <Switch value={includeInTotal} onValueChange={setIncludeInTotal} />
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
            <Switch value={isArchived} onValueChange={setIsArchived} />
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
          {saving ? "Saving..." : isEditing ? "Save Changes" : "Create Wallet"}
        </ButtonText>
      </Button>
    </ScreenContainer>
  );
}
