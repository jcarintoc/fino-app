import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet } from "react-native";

import { HStack } from "@/components/ui/hstack";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { DualMoneyText } from "@/shared/components/DualMoneyText";
import { EntityIcon } from "@/shared/components/EntityIcon";
import type { AppSettings } from "@/shared/hooks/useSettings";
import { isLightHexColor, isValidHexColor } from "@/shared/utils/cardColors";

import type { WalletWithBalance } from "../types/wallet.types";

interface WalletCardProps {
  wallet: WalletWithBalance;
  settings: AppSettings;
  hideBalances?: boolean;
  onPress?: () => void;
  className?: string;
}

const LIGHT_INK = {
  text: "#FAFAFA",
  muted: "rgba(250, 250, 250, 0.72)",
  border: "rgba(250, 250, 250, 0.14)",
};

const DARK_INK = {
  text: "#0A0A0A",
  muted: "rgba(10, 10, 10, 0.58)",
  border: "rgba(10, 10, 10, 0.1)",
};

export function WalletCard({
  wallet,
  settings,
  hideBalances = false,
  onPress,
  className = "",
}: WalletCardProps) {
  const [failedSkinUri, setFailedSkinUri] = useState<string | null>(null);
  const hasSkin = Boolean(wallet.skinUri) && failedSkinUri !== wallet.skinUri;
  const hasCustomHex = !hasSkin && isValidHexColor(wallet.color);
  const ink = hasCustomHex
    ? isLightHexColor(wallet.color)
      ? DARK_INK
      : LIGHT_INK
    : null;

  const inkColor = ink?.text;
  const mutedInkColor = ink?.muted;

  return (
    <Pressable
      onPress={onPress}
      style={[
        { aspectRatio: 1.586 },
        hasCustomHex
          ? { backgroundColor: wallet.color, borderColor: ink?.border }
          : undefined,
      ]}
      className={`justify-between overflow-hidden rounded-3xl border p-6 data-[active=true]:opacity-85 ${
        hasSkin
          ? "border-transparent"
          : hasCustomHex
            ? ""
            : "border-border bg-card"
      } ${className}`}
    >
      {hasSkin && wallet.skinUri ? (
        <Image
          source={{ uri: wallet.skinUri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          onError={() => setFailedSkinUri(wallet.skinUri)}
        />
      ) : (
        <>
          <HStack space="sm" className="items-center">
            <EntityIcon
              icon={wallet.icon}
              iconSize="md"
              emojiSize="xl"
              colorStyle={inkColor ? { color: inkColor } : undefined}
            />
            <Text
              size="lg"
              bold
              strikeThrough={wallet.isArchived}
              isTruncated
              numberOfLines={1}
              style={inkColor ? { color: inkColor } : undefined}
              className={
                inkColor
                  ? "flex-1"
                  : wallet.isArchived
                    ? "flex-1 text-muted-foreground"
                    : "flex-1 text-foreground"
              }
            >
              {wallet.name}
            </Text>
          </HStack>

          <DualMoneyText
            amountMinor={wallet.currentBalanceMinor}
            currencySymbol={wallet.currencyCode}
            currencyDecimals={wallet.currencyDecimals}
            settings={settings}
            hideBalances={hideBalances}
            align="left"
            primarySize="xl"
            primaryStyle={inkColor ? { color: inkColor } : undefined}
            secondaryStyle={
              mutedInkColor ? { color: mutedInkColor } : undefined
            }
          />
        </>
      )}
    </Pressable>
  );
}
