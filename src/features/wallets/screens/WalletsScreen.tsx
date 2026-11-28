import { IconPlus } from "@tabler/icons-react-native";
import { router } from "expo-router";
import React, { useState } from "react";

import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { DualMoneyText } from "@/shared/components/DualMoneyText";
import { ScreenContainer } from "@/shared/components/ScreenContainer";
import { useSettings } from "@/shared/hooks/useSettings";

import { WalletCard } from "../components/WalletCard";
import { useWallets } from "../hooks/useWallets";

export function WalletsScreen() {
  const [showArchived, setShowArchived] = useState(false);
  const { wallets, netTotalMinor } = useWallets({
    includeArchived: showArchived,
  });
  const { settings } = useSettings();
  const { hideBalances } = settings;

  const activeWallets = wallets.filter((w) => !w.isArchived);
  const archivedWallets = wallets.filter((w) => w.isArchived);

  return (
    <ScreenContainer scrollable contentClassName="gap-4">
      <HStack className="items-center justify-between">
        <Heading size="2xl" bold className="text-foreground">
          Wallets
        </Heading>
        <Button
          size="sm"
          onPress={() => router.push("/account/new")}
          className="rounded-xl"
        >
          <ButtonIcon as={IconPlus} />
          <ButtonText>Add Wallet</ButtonText>
        </Button>
      </HStack>

      <Card className="rounded-2xl border-0 bg-primary">
        <VStack space="xs">
          <Text
            size="xs"
            className="font-google-bold uppercase tracking-wider text-muted"
          >
            Total Net Balance
          </Text>
          <DualMoneyText
            amountMinor={netTotalMinor}
            currencySymbol={settings.currencySymbol}
            currencyDecimals={settings.currencyDecimals}
            settings={settings}
            hideBalances={hideBalances}
            align="left"
            primarySize="3xl"
            primaryClassName="text-primary-foreground"
            secondaryClassName="text-primary-foreground opacity-75"
          />
        </VStack>
      </Card>

      {activeWallets.length === 0 ? (
        <VStack space="sm" className="items-center py-6">
          <Text size="sm" className="text-center text-muted-foreground">
            No active wallets yet. Add one to start tracking balances.
          </Text>
        </VStack>
      ) : (
        <VStack space="sm">
          {activeWallets.map((wallet) => (
            <WalletCard
              key={wallet.id}
              wallet={wallet}
              settings={settings}
              hideBalances={hideBalances}
              onPress={() => router.push(`/account/${wallet.id}`)}
            />
          ))}
        </VStack>
      )}

      <Button
        variant="link"
        size="sm"
        onPress={() => setShowArchived((v) => !v)}
        className="self-center"
      >
        <ButtonText className="text-muted-foreground">
          {showArchived ? "Hide archived wallets" : "Show archived wallets"}
        </ButtonText>
      </Button>

      {showArchived && archivedWallets.length > 0 ? (
        <VStack space="sm">
          {archivedWallets.map((wallet) => (
            <WalletCard
              key={wallet.id}
              wallet={wallet}
              settings={settings}
              hideBalances={hideBalances}
              onPress={() => router.push(`/account/${wallet.id}`)}
            />
          ))}
        </VStack>
      ) : null}
    </ScreenContainer>
  );
}
