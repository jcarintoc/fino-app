import React, { useEffect } from 'react';

import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { EntityIcon } from '@/shared/components/EntityIcon';

import { useWallets } from '../hooks/useWallets';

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

          return (
            <Pressable
              key={wallet.id}
              onPress={() => onSelect(wallet.id)}
              className={`rounded-full border py-1.5 pl-2 pr-3.5 data-[active=true]:opacity-85 ${
                active
                  ? 'border-primary bg-primary'
                  : 'border-border bg-card'
              }`}
            >
              <HStack space="sm" className="items-center">
                <Box
                  className={`h-7 w-7 items-center justify-center rounded-full ${
                    active ? 'bg-primary-foreground/15' : 'bg-muted'
                  }`}
                >
                  <EntityIcon
                    icon={wallet.icon}
                    iconSize="sm"
                    emojiSize="sm"
                    className={active ? 'text-primary-foreground' : 'text-foreground'}
                  />
                </Box>
                <Text
                  size="xs"
                  className={
                    active
                      ? 'font-semibold text-primary-foreground'
                      : 'font-medium text-foreground'
                  }
                >
                  {wallet.name}
                </Text>
              </HStack>
            </Pressable>
          );
        })}
      </HStack>
    </ScrollView>
  );
}
