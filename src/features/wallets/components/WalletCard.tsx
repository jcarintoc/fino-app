import React from 'react';

import { Badge, BadgeText } from '@/components/ui/badge';
import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { DbIcon } from '@/shared/constants/iconMap';
import { formatMoney } from '@/shared/utils/money';

import type { WalletWithBalance } from '../types/wallet.types';

interface WalletCardProps {
  wallet: WalletWithBalance;
  currencySymbol: string;
  currencyDecimals: number;
  hideBalances?: boolean;
  onPress?: () => void;
}

export function WalletCard({
  wallet,
  currencySymbol,
  currencyDecimals,
  hideBalances = false,
  onPress,
}: WalletCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className="rounded-2xl border border-border bg-card p-4 data-[active=true]:bg-muted"
    >
      <HStack space="md" className="items-center justify-between">
        <HStack space="md" className="flex-1 items-center pr-2">
          <Box
            className="h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: `${wallet.color}20` }}
          >
            <DbIcon name={wallet.icon} size={22} color={wallet.color} />
          </Box>
          <VStack space="xs" className="flex-1">
            <Text
              size="md"
              bold
              strikeThrough={wallet.isArchived}
              isTruncated
              numberOfLines={1}
              className={
                wallet.isArchived ? 'text-muted-foreground' : 'text-foreground'
              }
            >
              {wallet.name}
            </Text>
            <HStack space="xs" className="flex-wrap items-center">
              <Text size="xs" className="capitalize text-muted-foreground">
                {wallet.type}
              </Text>
              {!wallet.includeInTotal ? (
                <Badge variant="secondary">
                  <BadgeText>Excluded</BadgeText>
                </Badge>
              ) : null}
              {wallet.isArchived ? (
                <Badge variant="outline">
                  <BadgeText>Archived</BadgeText>
                </Badge>
              ) : null}
            </HStack>
          </VStack>
        </HStack>

        <Text size="md" bold className="tabular-nums text-foreground">
          {hideBalances
            ? '••••'
            : formatMoney(
                wallet.currentBalanceMinor,
                currencySymbol,
                currencyDecimals,
              )}
        </Text>
      </HStack>
    </Pressable>
  );
}
