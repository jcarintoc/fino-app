import { IconCheck } from "@tabler/icons-react-native";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet } from "react-native";

import { Box } from "@/components/ui/box";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { ScrollView } from "@/components/ui/scroll-view";
import { Text } from "@/components/ui/text";
import { isLightHexColor, isValidHexColor } from "@/shared/utils/cardColors";

import { useWallets } from "../hooks/useWallets";

interface WalletPickerProps {
  selectedId: string | null;
  onSelect: (walletId: string) => void;
  excludeId?: string | null;
  autoSelectFirst?: boolean;
}

export function WalletPicker({
  selectedId,
  onSelect,
  excludeId,
  autoSelectFirst = false,
}: WalletPickerProps) {
  const { wallets } = useWallets();
  const [failedSkins, setFailedSkins] = useState<Record<string, string>>({});
  const visible = wallets.filter((w) => !w.isArchived && w.id !== excludeId);

  useEffect(() => {
    if (
      autoSelectFirst &&
      visible.length > 0 &&
      (!selectedId || !visible.some((w) => w.id === selectedId))
    ) {
      onSelect(visible[0].id);
    }
  }, [autoSelectFirst, visible, selectedId, onSelect]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="py-0.5"
    >
      <HStack space="sm">
        {visible.map((wallet) => {
          const active = wallet.id === selectedId;
          const hasSkin =
            Boolean(wallet.skinUri) &&
            failedSkins[wallet.id] !== wallet.skinUri;
          const hasCustomHex = !hasSkin && isValidHexColor(wallet.color);
          const inkColor = hasCustomHex
            ? isLightHexColor(wallet.color)
              ? "#0A0A0A"
              : "#FAFAFA"
            : undefined;
          const mutedInkColor = hasCustomHex
            ? isLightHexColor(wallet.color)
              ? "rgba(10, 10, 10, 0.65)"
              : "rgba(250, 250, 250, 0.72)"
            : undefined;

          return (
            <Pressable
              key={wallet.id}
              onPress={() => onSelect(wallet.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={wallet.name}
              style={
                hasCustomHex ? { backgroundColor: wallet.color } : undefined
              }
              className={`h-[88px] w-36 justify-between overflow-hidden rounded-2xl p-2 data-[active=true]:brightness-90 border-2 ${
                active ? "border-primary" : "border-transparent"
              } ${!hasSkin && !hasCustomHex ? "bg-card" : ""} ${
                selectedId && !active ? "brightness-65 opacity-95" : ""
              }`}
            >
              {hasSkin && wallet.skinUri ? (
                <Image
                  source={{ uri: wallet.skinUri }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  onError={() =>
                    setFailedSkins((prev) => ({
                      ...prev,
                      [wallet.id]: wallet.skinUri!,
                    }))
                  }
                />
              ) : null}

              <HStack className="items-start justify-end">
                {active ? (
                  <Box className="h-5 w-5 items-center justify-center rounded-full bg-primary shadow-sm">
                    <Icon
                      as={IconCheck}
                      size="2xs"
                      className="text-primary-foreground"
                    />
                  </Box>
                ) : null}
              </HStack>

              <Box className="self-start rounded-md bg-black px-2 py-0.5">
                <Text size="xs" bold numberOfLines={1} className="text-white">
                  {wallet.name}
                </Text>
              </Box>
            </Pressable>
          );
        })}
      </HStack>
    </ScrollView>
  );
}
