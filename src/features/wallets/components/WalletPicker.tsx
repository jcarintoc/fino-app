import React, { useEffect } from 'react';

import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { getIconComponent } from '@/shared/constants/iconMap';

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
          const IconComp = getIconComponent(wallet.icon);
          const active = wallet.id === selectedId;

          return (
            <Pressable
              key={wallet.id}
              onPress={() => onSelect(wallet.id)}
              className={`rounded-xl border px-3 py-2 data-[active=true]:opacity-80 ${
                active
                  ? 'border-primary bg-accent'
                  : 'border-border bg-card'
              }`}
            >
              <HStack space="sm" className="items-center">
                <Box
                  className={`h-6 w-6 items-center justify-center rounded-full ${
                    active ? 'bg-primary' : 'bg-muted'
                  }`}
                >
                  <Icon
                    as={IconComp}
                    size="xs"
                    className={active ? 'text-primary-foreground' : 'text-muted-foreground'}
                  />
                </Box>
                <Text
                  size="sm"
                  className={
                    active
                      ? 'font-semibold text-foreground'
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
