import {
  IconArrowRight,
  IconChevronRight,
  IconPlus,
  IconRepeat,
  IconTransfer,
} from '@tabler/icons-react-native';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';

import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import {
  daysUntilRenewal,
  formatRenewalCountdown,
  getInstallmentProgress,
  RECURRING_FREQUENCIES,
  recurringRepo,
  totalMonthlyMinor,
  totalRemainingMinor,
  type RecurringRule,
} from '@/features/transactions/api/recurringRepo';
import { DualMoneyText } from '@/shared/components/DualMoneyText';
import { EntityIcon } from '@/shared/components/EntityIcon';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { dbEvents } from '@/shared/events/dbEvents';
import { useSettings } from '@/shared/hooks/useSettings';
import { formatMoney } from '@/shared/utils/money';

import { SettingsGroup, SettingsHeader } from '../components/SettingsList';
import { SubscriptionFormModal } from '../components/SubscriptionFormModal';

function RuleTitle({ rule, muted = false }: { rule: RecurringRule; muted?: boolean }) {
  const colorClass = muted ? 'text-muted-foreground' : 'text-foreground';
  if (!rule.note && rule.type === 'transfer') {
    return (
      <HStack space="xs" className="items-center">
        <Text size="md" isTruncated numberOfLines={1} className={`shrink font-medium ${colorClass}`}>
          {rule.accountName}
        </Text>
        <Icon as={IconArrowRight} size="xs" className="text-muted-foreground" />
        <Text size="md" isTruncated numberOfLines={1} className={`shrink font-medium ${colorClass}`}>
          {rule.toAccountName ?? 'Wallet'}
        </Text>
      </HStack>
    );
  }
  return (
    <Text size="md" isTruncated numberOfLines={1} className={`font-medium ${colorClass}`}>
      {rule.note || rule.categoryName || 'Subscription'}
    </Text>
  );
}

interface RecurringSettingsScreenProps {
  variant?: 'subscription' | 'installment';
}

export function RecurringSettingsScreen({
  variant = 'subscription',
}: RecurringSettingsScreenProps) {
  const isInstallments = variant === 'installment';
  const { settings } = useSettings();
  const [rules, setRules] = useState<RecurringRule[]>([]);
  const [formOpen, setFormOpen] = useState(false);

  const reload = useCallback(async () => {
    const all = await recurringRepo.list();
    setRules(
      all.filter((r) =>
        isInstallments ? r.totalPayments !== null : r.totalPayments === null,
      ),
    );
  }, [isInstallments]);

  useEffect(() => {
    void Promise.resolve().then(reload);
    return dbEvents.subscribe('recurring', reload);
  }, [reload]);

  const activeRules = rules.filter((r) => r.isActive);
  const pausedRules = rules.filter(
    (r) => !r.isActive && (r.totalPayments === null || r.paidCount < r.totalPayments),
  );
  const completedRules = rules.filter(
    (r) => !r.isActive && r.totalPayments !== null && r.paidCount >= r.totalPayments,
  );
  const nextRule = activeRules[0] ?? null;

  const monthlyTotalMinor = totalMonthlyMinor(activeRules, settings);
  const heroPrimaryMinor = isInstallments
    ? totalRemainingMinor(activeRules, settings)
    : monthlyTotalMinor;
  const heroSecondaryMinor = isInstallments
    ? monthlyTotalMinor
    : monthlyTotalMinor * 12;

  function renderGroup(title: string, list: RecurringRule[]) {
    return (
      <SettingsGroup title={title}>
        {list.map((rule) => {
          const cycleLabel =
            RECURRING_FREQUENCIES.find((f) => f.key === rule.frequency)?.label ??
            rule.frequency;
          const installment = getInstallmentProgress(rule);
          const isOverdue = rule.isActive && daysUntilRenewal(rule.nextRunAt) < 0;
          return (
            <Pressable
              key={rule.id}
              onPress={() => router.push(`/settings/recurring/${rule.id}`)}
              className="min-h-[68px] flex-row items-center justify-between px-4 py-3.5 data-[active=true]:bg-accent"
            >
              <HStack space="md" className="flex-1 items-center pr-3">
                <Box className="h-10 w-10 items-center justify-center rounded-xl bg-muted">
                  {rule.type === 'transfer' ? (
                    <Icon as={IconTransfer} size="sm" className="text-foreground" />
                  ) : (
                    <EntityIcon
                      icon={rule.categoryIcon ?? '🔁'}
                      fallbackEmoji="🔁"
                      iconSize="sm"
                      emojiSize="md"
                    />
                  )}
                </Box>
                <VStack className="flex-1 gap-0.5">
                  <RuleTitle rule={rule} muted={!rule.isActive} />
                  <Text
                    size="xs"
                    className={isOverdue ? 'font-medium text-destructive' : 'text-muted-foreground'}
                    numberOfLines={1}
                  >
                    {installment
                      ? installment.remainingPayments > 0
                        ? `${rule.paidCount} / ${installment.totalPayments} paid · ${
                            rule.isActive
                              ? formatRenewalCountdown(rule.nextRunAt)
                              : 'Paused'
                          }`
                        : `${rule.paidCount} / ${installment.totalPayments} paid · Completed`
                      : rule.isActive
                        ? `${cycleLabel} · ${formatRenewalCountdown(rule.nextRunAt)}`
                        : `${cycleLabel} · Paused`}
                  </Text>
                  {installment ? (
                    <Progress value={installment.progressValue} className="mt-1 h-1.5">
                      <ProgressFilledTrack />
                    </Progress>
                  ) : null}
                </VStack>
              </HStack>

              <HStack space="sm" className="items-center">
                <DualMoneyText
                  amountMinor={rule.amountMinor}
                  currencySymbol={rule.currencyCode}
                  currencyDecimals={rule.currencyDecimals}
                  settings={settings}
                  hideBalances={settings.hideBalances}
                  align="right"
                  primarySize="md"
                />
                <Icon as={IconChevronRight} size="sm" className="text-muted-foreground" />
              </HStack>
            </Pressable>
          );
        })}
      </SettingsGroup>
    );
  }

  return (
    <ScreenContainer scrollable contentClassName="gap-6 pb-8">
      <SettingsHeader
        title={isInstallments ? 'Installments' : 'Subscriptions'}
        right={
          <Button size="sm" onPress={() => setFormOpen(true)} className="rounded-full px-3.5">
            <ButtonIcon as={IconPlus} />
            <ButtonText>Add</ButtonText>
          </Button>
        }
      />

      {activeRules.length > 0 ? (
        <Box className="gap-4 rounded-2xl bg-primary p-5">
          <HStack className="items-end justify-between">
            <VStack className="gap-1">
              <Text size="xs" className="font-medium text-primary-foreground opacity-75">
                {isInstallments ? 'Remaining balance' : 'Monthly total'}
              </Text>
              <DualMoneyText
                amountMinor={heroPrimaryMinor}
                currencySymbol={settings.currencySymbol}
                currencyDecimals={settings.currencyDecimals}
                settings={settings}
                hideBalances={settings.hideBalances}
                align="left"
                primarySize="3xl"
                primaryClassName="text-primary-foreground"
                secondaryClassName="text-primary-foreground opacity-75"
              />
            </VStack>
            <VStack className="items-end gap-0.5">
              <Text size="2xs" className="text-primary-foreground opacity-65">
                {isInstallments ? 'Monthly' : 'Yearly'}
              </Text>
              <Text size="sm" bold className="text-primary-foreground opacity-85">
                {settings.hideBalances
                  ? '••••'
                  : formatMoney(
                      heroSecondaryMinor,
                      settings.currencySymbol,
                      settings.currencyDecimals,
                    )}
              </Text>
            </VStack>
          </HStack>

          {nextRule ? (
            <Box className="border-t border-border/25 pt-3">
              <Text size="xs" className="text-primary-foreground opacity-80" numberOfLines={1}>
                Next: {nextRule.note || nextRule.categoryName || nextRule.accountName} ·{' '}
                {formatRenewalCountdown(nextRule.nextRunAt)}
              </Text>
            </Box>
          ) : null}
        </Box>
      ) : null}

      {rules.length === 0 ? (
        <Card size="sm" className="items-center gap-3 rounded-2xl px-6 py-10">
          <Box className="h-11 w-11 items-center justify-center rounded-2xl bg-muted">
            <Icon as={IconRepeat} size="lg" className="text-foreground" />
          </Box>
          <VStack space="xs" className="items-center">
            <Text size="sm" bold className="text-foreground">
              {isInstallments ? 'No installments yet' : 'No subscriptions yet'}
            </Text>
            <Text size="xs" className="text-center text-muted-foreground">
              {isInstallments
                ? 'Track fixed-term payment plans and payoff progress.'
                : 'Track your recurring bills and renewals in one place.'}
            </Text>
          </VStack>
          <Button size="sm" onPress={() => setFormOpen(true)} className="mt-1 rounded-full px-5">
            <ButtonIcon as={IconPlus} />
            <ButtonText>{isInstallments ? 'Add installment' : 'Add subscription'}</ButtonText>
          </Button>
        </Card>
      ) : (
        <VStack space="xl">
          {activeRules.length > 0
            ? renderGroup(`Active (${activeRules.length})`, activeRules)
            : null}
          {pausedRules.length > 0 ? renderGroup(`Paused (${pausedRules.length})`, pausedRules) : null}
          {completedRules.length > 0
            ? renderGroup(`Completed (${completedRules.length})`, completedRules)
            : null}
        </VStack>
      )}

      {formOpen ? (
        <SubscriptionFormModal
          editingRule={null}
          mode={variant}
          onClose={() => setFormOpen(false)}
        />
      ) : null}
    </ScreenContainer>
  );
}
