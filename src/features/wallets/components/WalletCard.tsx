import React from 'react';

import { Badge, BadgeText } from '@/components/ui/badge';
import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { DualMoneyText } from '@/shared/components/DualMoneyText';
import { getIconComponent } from '@/shared/constants/iconMap';
import type { AppSettings } from '@/shared/hooks/useSettings';

import type { WalletWithBalance } from '../types/wallet.types';

interface WalletCardProps {
  wallet: WalletWithBalance;
  settings: AppSettings;
  hideBalances?: boolean;
  onPress?: () => void;
}

export function WalletCard({
  wallet,
  settings,
  hideBalances = false,
  onPress,
}: WalletCardProps) {
  const WalletIcon = getIconComponent(wallet.icon);

  return (
    <Pressable
      onPress={onPress}
      className="rounded-2xl border border-border bg-card p-4 data-[active=true]:bg-muted"
    >
      <HStack space="md" className="items-center justify-between">
        <HStack space="md" className="flex-1 items-center pr-2">
          <Box className="h-11 w-11 items-center justify-center rounded-full bg-muted">
            <Icon as={WalletIcon} size="lg" className="text-foreground" />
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
                {wallet.type} · {wallet.currencyCode}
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

        <DualMoneyText
          amountMinor={wallet.currentBalanceMinor}
          currencySymbol={wallet.currencyCode}
          currencyDecimals={wallet.currencyDecimals}
          settings={settings}
          hideBalances={hideBalances}
          align="right"
          primarySize="md"
        />
      </HStack>
    </Pressable>
  );
}
