import {
  IconPencil,
  IconPlayerPause,
  IconPlayerPlay,
  IconTrash,
} from "@tabler/icons-react-native";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { Badge, BadgeText } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Divider } from "@/components/ui/divider";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Progress, ProgressFilledTrack } from "@/components/ui/progress";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import {
  describeFrequency,
  formatRenewalCountdown,
  getInstallmentProgress,
  recurringRepo,
  type RecurringRule,
} from "@/features/transactions/api/recurringRepo";
import { transactionRepo } from "@/features/transactions/api/transactionRepo";
import { TransactionRow } from "@/features/transactions/components/TransactionRow";
import type { TransactionWithDetails } from "@/features/transactions/types/transaction.types";
import { DualMoneyText } from "@/shared/components/DualMoneyText";
import { EntityIcon } from "@/shared/components/EntityIcon";
import { ScreenContainer } from "@/shared/components/ScreenContainer";
import { dbEvents } from "@/shared/events/dbEvents";
import { useSettings } from "@/shared/hooks/useSettings";
import { getDayLabel, toLocalDateKey } from "@/shared/utils/date";
import { formatMoney } from "@/shared/utils/money";

import { SettingsGroup, SettingsHeader } from "../components/SettingsList";
import { SubscriptionFormModal } from "../components/SubscriptionFormModal";

interface SubscriptionDetailScreenProps {
  subscriptionId: string;
}

export function SubscriptionDetailScreen({
  subscriptionId,
}: SubscriptionDetailScreenProps) {
  const { settings } = useSettings();
  const [rule, setRule] = useState<RecurringRule | null>(null);
  const [payments, setPayments] = useState<TransactionWithDetails[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const reload = useCallback(async () => {
    const found = await recurringRepo.getById(subscriptionId);
    setRule(found);
    if (found) {
      const history = await transactionRepo.listFiltered(
        {
          type: found.type,
          accountId: found.accountId,
          categoryId: found.categoryId,
          query: found.note ?? undefined,
        },
        20,
      );
      setPayments(history);
    } else {
      setPayments([]);
    }
    setLoaded(true);
  }, [subscriptionId]);

  useEffect(() => {
    void Promise.resolve().then(reload);
    const unsubRecurring = dbEvents.subscribe("recurring", reload);
    const unsubTxns = dbEvents.subscribe("transactions", reload);
    return () => {
      unsubRecurring();
      unsubTxns();
    };
  }, [reload]);

  if (loaded && !rule) {
    return (
      <ScreenContainer contentClassName="gap-6">
        <SettingsHeader title="Subscription" />
        <Card size="sm" className="items-center gap-2 rounded-2xl px-6 py-10">
          <Text size="sm" bold className="text-foreground">
            Subscription not found
          </Text>
          <Text size="xs" className="text-center text-muted-foreground">
            It may have been deleted.
          </Text>
        </Card>
      </ScreenContainer>
    );
  }

  if (!rule) {
    return <ScreenContainer>{null}</ScreenContainer>;
  }

  const title = rule.note || rule.categoryName || "Subscription";
  const installment = getInstallmentProgress(rule);
  const isCompleted = installment?.isCompleted ?? false;

  return (
    <ScreenContainer scrollable contentClassName="gap-6 pb-8">
      <SettingsHeader
        title={installment ? "Installment" : "Subscription"}
        right={
          <Button
            variant="outline"
            size="sm"
            onPress={() => setEditOpen(true)}
            className="rounded-full px-3.5"
          >
            <ButtonIcon as={IconPencil} />
            <ButtonText>Edit</ButtonText>
          </Button>
        }
      />

      <Card size="sm" className="gap-5 rounded-2xl p-5">
        <HStack className="items-center justify-between">
          <HStack space="md" className="flex-1 items-center pr-3">
            <Box className="h-11 w-11 items-center justify-center rounded-2xl bg-muted">
              <EntityIcon
                icon={rule.categoryIcon ?? "🔁"}
                fallbackEmoji="🔁"
                iconSize="md"
                emojiSize="lg"
              />
            </Box>
            <VStack className="flex-1 gap-0.5">
              <Text
                size="lg"
                bold
                className="text-foreground"
                numberOfLines={1}
              >
                {title}
              </Text>
              <Text
                size="xs"
                className="text-muted-foreground"
                numberOfLines={1}
              >
                {rule.isActive
                  ? `${describeFrequency(rule.frequency, rule.nextRunAt)} · ${formatRenewalCountdown(rule.nextRunAt)}`
                  : `${describeFrequency(rule.frequency, rule.nextRunAt)} · Paused`}
              </Text>
            </VStack>
          </HStack>

          <Badge variant={rule.isActive ? "default" : "secondary"}>
            <BadgeText>
              {rule.isActive ? "Active" : isCompleted ? "Completed" : "Paused"}
            </BadgeText>
          </Badge>
        </HStack>

        <Divider />

        <DualMoneyText
          amountMinor={rule.amountMinor}
          currencySymbol={rule.currencyCode}
          currencyDecimals={rule.currencyDecimals}
          settings={settings}
          hideBalances={settings.hideBalances}
          align="left"
          primarySize="3xl"
        />

        {installment ? (
          <VStack space="xs">
            <HStack className="items-center justify-between">
              <Text size="xs" className="font-medium text-muted-foreground">
                {rule.paidCount} / {installment.totalPayments} paid
              </Text>
              <Text size="xs" className="font-medium text-muted-foreground">
                {settings.hideBalances
                  ? "••••"
                  : `${formatMoney(installment.remainingMinor, rule.currencyCode, rule.currencyDecimals)} left`}
              </Text>
            </HStack>
            <Progress value={installment.progressValue} className="h-2">
              <ProgressFilledTrack />
            </Progress>
          </VStack>
        ) : null}
      </Card>

      <SettingsGroup title="Details">
        {(
          [
            ["Next billing", getDayLabel(toLocalDateKey(rule.nextRunAt))],
            ["Wallet", rule.accountName],
            ["Category", rule.categoryName ?? "Uncategorized"],
          ] as const
        ).map(([label, value]) => (
          <HStack
            key={label}
            className="min-h-[50px] items-center justify-between px-4 py-3"
          >
            <Text size="sm" className="text-muted-foreground">
              {label}
            </Text>
            <Text size="sm" bold className="text-foreground">
              {value}
            </Text>
          </HStack>
        ))}
      </SettingsGroup>

      <HStack space="sm">
        {!isCompleted ? (
          <Button
            variant="outline"
            size="default"
            onPress={() => void recurringRepo.setActive(rule.id, !rule.isActive)}
            className="flex-1 rounded-2xl"
          >
            <ButtonIcon as={rule.isActive ? IconPlayerPause : IconPlayerPlay} />
            <ButtonText>{rule.isActive ? "Pause" : "Resume"}</ButtonText>
          </Button>
        ) : null}
        <Button
          variant="destructive"
          size="default"
          onPress={() => setDeleteOpen(true)}
          className="flex-1 rounded-2xl"
        >
          <ButtonIcon as={IconTrash} className="text-white" />
          <ButtonText className="text-white">Delete</ButtonText>
        </Button>
      </HStack>

      <VStack space="sm">
        <Text
          size="xs"
          bold
          className="px-1 uppercase tracking-wider text-muted-foreground"
        >
          Payment history
        </Text>
        {payments.length === 0 ? (
          <Card size="sm" className="items-center rounded-2xl px-6 py-6">
            <Text size="xs" className="text-muted-foreground">
              No logged payments yet
            </Text>
          </Card>
        ) : (
          payments.map((txn, idx) => (
            <React.Fragment key={txn.id}>
              {idx > 0 ? <Divider /> : null}
              <TransactionRow
                className="mt-6"
                transaction={txn}
                settings={settings}
                onPress={() => router.push(`/transaction/${txn.id}`)}
              />
            </React.Fragment>
          ))
        )}
      </VStack>

      {editOpen ? (
        <SubscriptionFormModal
          key={rule.id}
          editingRule={rule}
          onClose={() => setEditOpen(false)}
        />
      ) : null}

      <AlertDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading size="md" bold className="text-foreground">
              Delete subscription?
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="py-3">
            <Text size="sm" className="text-muted-foreground">
              Past entries already logged will remain in your history.
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <HStack space="sm" className="w-full justify-end">
              <Button
                variant="outline"
                size="sm"
                onPress={() => setDeleteOpen(false)}
              >
                <ButtonText>Cancel</ButtonText>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onPress={async () => {
                  await recurringRepo.remove(rule.id);
                  setDeleteOpen(false);
                  router.back();
                }}
              >
                <ButtonText>Delete</ButtonText>
              </Button>
            </HStack>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ScreenContainer>
  );
}
