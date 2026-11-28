import {
  IconArrowRight,
  IconPlayerPause,
  IconPlayerPlay,
  IconRepeat,
  IconTransfer,
  IconTrash,
} from '@tabler/icons-react-native';
import React, { useCallback, useEffect, useState } from 'react';

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import {
  describeFrequency,
  recurringRepo,
  type RecurringRule,
} from '@/features/transactions/api/recurringRepo';
import { DualMoneyText } from '@/shared/components/DualMoneyText';
import { EntityIcon } from '@/shared/components/EntityIcon';
import { ScreenContainer } from '@/shared/components/ScreenContainer';
import { dbEvents } from '@/shared/events/dbEvents';
import { useSettings } from '@/shared/hooks/useSettings';
import { getDayLabel, toLocalDateKey } from '@/shared/utils/date';

import { SettingsGroup, SettingsHeader } from '../components/SettingsList';

function RuleTitle({ rule, muted = false }: { rule: RecurringRule; muted?: boolean }) {
  const colorClass = muted ? 'text-muted-foreground' : 'text-foreground';
  if (!rule.note && rule.type === 'transfer') {
    return (
      <HStack space="xs" className="items-center">
        <Text size="sm" isTruncated numberOfLines={1} className={`shrink font-medium ${colorClass}`}>
          {rule.accountName}
        </Text>
        <Icon as={IconArrowRight} size="xs" className="text-muted-foreground" />
        <Text size="sm" isTruncated numberOfLines={1} className={`shrink font-medium ${colorClass}`}>
          {rule.toAccountName ?? 'Wallet'}
        </Text>
      </HStack>
    );
  }
  return (
    <Text size="sm" isTruncated numberOfLines={1} className={`font-medium ${colorClass}`}>
      {rule.note || rule.categoryName || 'Entry'}
    </Text>
  );
}

export function RecurringSettingsScreen() {
  const { settings } = useSettings();
  const [rules, setRules] = useState<RecurringRule[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<RecurringRule | null>(null);

  const reload = useCallback(async () => {
    setRules(await recurringRepo.list());
  }, []);

  useEffect(() => {
    void Promise.resolve().then(reload);
    return dbEvents.subscribe('recurring', reload);
  }, [reload]);

  const activeRules = rules.filter((r) => r.isActive);
  const pausedRules = rules.filter((r) => !r.isActive);
  const nextRule = activeRules[0] ?? null;

  function renderGroup(title: string, list: RecurringRule[]) {
    return (
      <SettingsGroup title={title}>
        {list.map((rule) => (
          <HStack
            key={rule.id}
            className="min-h-[62px] items-center justify-between px-4 py-2.5"
          >
            <HStack space="md" className="flex-1 items-center pr-2">
              <Box className="h-9 w-9 items-center justify-center rounded-xl bg-muted">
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
              <VStack className="flex-1">
                <RuleTitle rule={rule} muted={!rule.isActive} />
                <Text size="xs" className="text-muted-foreground" numberOfLines={1}>
                  {describeFrequency(rule.frequency, rule.nextRunAt)}
                  {rule.isActive
                    ? ` · Next: ${getDayLabel(toLocalDateKey(rule.nextRunAt))}`
                    : ' · Paused'}
                </Text>
              </VStack>
            </HStack>

            <HStack space="xs" className="items-center">
              <DualMoneyText
                amountMinor={rule.amountMinor}
                currencySymbol={rule.accountCurrencyCode}
                currencyDecimals={rule.accountCurrencyDecimals}
                settings={settings}
                type={rule.type}
                align="right"
                primarySize="sm"
              />
              <Button
                variant="ghost"
                size="icon"
                onPress={() => void recurringRepo.setActive(rule.id, !rule.isActive)}
                accessibilityLabel={rule.isActive ? 'Pause recurring rule' : 'Resume recurring rule'}
              >
                <ButtonIcon
                  as={rule.isActive ? IconPlayerPause : IconPlayerPlay}
                  className={rule.isActive ? 'text-muted-foreground' : 'text-primary'}
                />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onPress={() => setDeleteTarget(rule)}
                accessibilityLabel="Delete recurring rule"
              >
                <ButtonIcon as={IconTrash} className="text-muted-foreground" />
              </Button>
            </HStack>
          </HStack>
        ))}
      </SettingsGroup>
    );
  }

  return (
    <ScreenContainer scrollable contentClassName="gap-5">
      <SettingsHeader title="Recurring" />

      {nextRule ? (
        <Card size="sm" className="rounded-2xl px-4 py-3.5">
          <HStack space="sm" className="items-center">
            <Box className="h-9 w-9 items-center justify-center rounded-xl bg-muted">
              <Icon as={IconRepeat} size="sm" className="text-primary" />
            </Box>
            <VStack className="flex-1">
              <Text size="xs" className="font-medium uppercase tracking-wider text-muted-foreground">
                Next scheduled
              </Text>
              <Text size="sm" bold className="text-foreground" numberOfLines={1}>
                {nextRule.note || nextRule.categoryName || nextRule.accountName} ·{' '}
                {getDayLabel(toLocalDateKey(nextRule.nextRunAt))}
              </Text>
            </VStack>
          </HStack>
        </Card>
      ) : null}

      {rules.length === 0 ? (
        <Card size="sm" className="items-center gap-2 rounded-2xl px-6 py-8">
          <Box className="h-11 w-11 items-center justify-center rounded-2xl bg-muted">
            <Icon as={IconRepeat} size="lg" className="text-primary" />
          </Box>
          <Text size="sm" bold className="text-foreground">
            No recurring entries yet
          </Text>
          <Text size="xs" className="text-center text-muted-foreground">
            Choose a Repeat schedule when logging a new expense, income, or transfer.
          </Text>
        </Card>
      ) : (
        <VStack space="lg">
          {activeRules.length > 0 ? renderGroup(`Active (${activeRules.length})`, activeRules) : null}
          {pausedRules.length > 0 ? renderGroup(`Paused (${pausedRules.length})`, pausedRules) : null}
        </VStack>
      )}

      <AlertDialog isOpen={deleteTarget !== null} onClose={() => setDeleteTarget(null)}>
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading size="md" bold className="text-foreground">
              Delete recurring rule?
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="py-3">
            <Text size="sm" className="text-muted-foreground">
              Past entries already logged will remain in your history.
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <HStack space="sm" className="w-full justify-end">
              <Button variant="outline" size="sm" onPress={() => setDeleteTarget(null)}>
                <ButtonText>Cancel</ButtonText>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onPress={async () => {
                  if (deleteTarget) await recurringRepo.remove(deleteTarget.id);
                  setDeleteTarget(null);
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
