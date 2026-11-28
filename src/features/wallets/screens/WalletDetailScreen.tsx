import { IconPencil, IconX } from "@tabler/icons-react-native";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";

import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Divider } from "@/components/ui/divider";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { transactionRepo } from "@/features/transactions/api/transactionRepo";
import { TransactionRow } from "@/features/transactions/components/TransactionRow";
import type { TransactionWithDetails } from "@/features/transactions/types/transaction.types";
import { DualMoneyText } from "@/shared/components/DualMoneyText";
import { ScreenContainer } from "@/shared/components/ScreenContainer";
import { dbEvents } from "@/shared/events/dbEvents";
import { useSettings } from "@/shared/hooks/useSettings";

import { walletRepo } from "../api/walletRepo";
import { WalletCard } from "../components/WalletCard";
import type { WalletWithBalance } from "../types/wallet.types";

interface WalletDetailScreenProps {
  accountId: string;
}

export function WalletDetailScreen({ accountId }: WalletDetailScreenProps) {
  const { settings } = useSettings();
  const [wallet, setWallet] = useState<WalletWithBalance | null>(null);
  const [transactions, setTransactions] = useState<TransactionWithDetails[]>(
    [],
  );

  const reload = useCallback(async () => {
    const [w, txns] = await Promise.all([
      walletRepo.getById(accountId),
      transactionRepo.listByAccount(accountId),
    ]);
    setWallet(w);
    setTransactions(txns);
  }, [accountId]);

  useEffect(() => {
    void Promise.resolve().then(reload);
    const unsubAccounts = dbEvents.subscribe("accounts", reload);
    const unsubTxns = dbEvents.subscribe("transactions", reload);
    return () => {
      unsubAccounts();
      unsubTxns();
    };
  }, [reload]);

  if (!wallet) {
    return (
      <ScreenContainer>
        <HStack className="items-center justify-between">
          <Heading size="xl" bold className="text-foreground">
            Wallet Details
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
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable contentClassName="gap-4">
      <HStack className="items-center justify-between">
        <Heading
          size="xl"
          bold
          isTruncated
          numberOfLines={1}
          className="flex-1 pr-2 text-foreground"
        >
          {wallet.name}
        </Heading>
        <HStack space="xs" className="items-center">
          <Button
            size="sm"
            variant="outline"
            onPress={() => router.push(`/account/edit/${wallet.id}`)}
            className="rounded-xl"
          >
            <ButtonIcon as={IconPencil} />
            <ButtonText>Edit</ButtonText>
          </Button>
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

      <WalletCard
        wallet={wallet}
        settings={settings}
        hideBalances={settings.hideBalances}
      />

      <Card className="rounded-2xl">
        <VStack space="md">
          <HStack className="items-start justify-between">
            <VStack space="xs">
              <Text size="xs" className="font-medium text-muted-foreground">
                Current Balance
              </Text>
              <DualMoneyText
                amountMinor={wallet.currentBalanceMinor}
                currencySymbol={wallet.currencyCode}
                currencyDecimals={wallet.currencyDecimals}
                settings={settings}
                hideBalances={settings.hideBalances}
                align="left"
                primarySize="2xl"
              />
            </VStack>
            <VStack space="xs" className="items-end">
              <Text size="xs" className="font-medium text-muted-foreground">
                Starting Balance
              </Text>
              <DualMoneyText
                amountMinor={wallet.initialBalanceMinor}
                currencySymbol={wallet.currencyCode}
                currencyDecimals={wallet.currencyDecimals}
                settings={settings}
                hideBalances={settings.hideBalances}
                align="right"
                primarySize="sm"
              />
            </VStack>
          </HStack>

          <Divider />

          <HStack className="items-center justify-between">
            <VStack space="xs">
              <Text size="xs" className="font-medium text-muted-foreground">
                Type & Currency
              </Text>
              <Text size="sm" bold className="capitalize text-foreground">
                {wallet.type} · {wallet.currencyCode}
              </Text>
            </VStack>
            <VStack space="xs" className="items-end">
              <Text size="xs" className="font-medium text-muted-foreground">
                Status
              </Text>
              <Text size="sm" bold className="text-foreground">
                {wallet.isArchived
                  ? "Archived"
                  : wallet.includeInTotal
                    ? "Included in Total"
                    : "Excluded from Total"}
              </Text>
            </VStack>
          </HStack>
        </VStack>
      </Card>

      <VStack space="sm">
        <Text
          size="xs"
          bold
          className="uppercase tracking-wider text-muted-foreground"
        >
          Recent Transactions
        </Text>
        {transactions.length === 0 ? (
          <Card size="sm" className="items-center rounded-2xl py-6">
            <Text size="sm" className="text-muted-foreground">
              No transactions for this wallet yet.
            </Text>
          </Card>
        ) : (
          <VStack space="3xl" className="pt-2 mt-4">
            {transactions.map((txn) => (
              <TransactionRow
                key={txn.id}
                transaction={txn}
                settings={settings}
                onPress={() => router.push(`/transaction/${txn.id}`)}
              />
            ))}
          </VStack>
        )}
      </VStack>
    </ScreenContainer>
  );
}
