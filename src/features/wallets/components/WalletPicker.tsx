import React, { useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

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
    if (autoSelectFirst && visible.length > 0 && (!selectedId || !visible.some((w) => w.id === selectedId))) {
      onSelect(visible[0].id);
    }
  }, [autoSelectFirst, visible, selectedId, onSelect]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2"
    >
      {visible.map((wallet) => {
        const Icon = getIconComponent(wallet.icon);
        const active = wallet.id === selectedId;

        return (
          <Pressable
            key={wallet.id}
            onPress={() => onSelect(wallet.id)}
            className={`flex-row items-center gap-2 rounded-xl border px-3 py-2 ${
              active
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
            }`}
          >
            <View
              className="h-6 w-6 items-center justify-center rounded-full"
              style={{ backgroundColor: `${wallet.color}20` }}
            >
              <Icon size={14} color={wallet.color} />
            </View>
            <Text
              className={`text-sm font-medium ${
                active
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-zinc-800 dark:text-zinc-200'
              }`}
            >
              {wallet.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
