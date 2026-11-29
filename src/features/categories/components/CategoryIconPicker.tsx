import React from 'react';

import { Box } from '@/components/ui/box';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { ICON_MAP } from '@/shared/constants/iconMap';

const CATEGORY_EMOJIS = [
  '🍔',
  '🛒',
  '🚗',
  '🧾',
  '🛍️',
  '💊',
  '🎬',
  '💰',
  '💻',
  '🎁',
  '🏠',
  '🏷️',
];

interface CategoryIconPickerProps {
  value: string;
  onSelect: (emoji: string) => void;
}

export function CategoryIconPicker({ value, onSelect }: CategoryIconPickerProps) {
  return (
    <VStack space="sm" className="rounded-xl border border-border bg-background p-3">
      <Box className="flex-row flex-wrap gap-2">
        {CATEGORY_EMOJIS.map((emoji) => {
          const active = value === emoji;
          return (
            <Pressable
              key={emoji}
              onPress={() => onSelect(emoji)}
              className={`h-10 w-10 items-center justify-center rounded-xl border ${
                active ? 'border-primary bg-accent' : 'border-border bg-card'
              }`}
            >
              <Text size="lg">{emoji}</Text>
            </Pressable>
          );
        })}
      </Box>
      <Input className="h-10 rounded-xl bg-card">
        <InputField
          value={value in ICON_MAP || CATEGORY_EMOJIS.includes(value) ? '' : value}
          onChangeText={(val) => {
            if (val) onSelect(val);
          }}
          placeholder="Or pick any emoji from keyboard..."
          maxLength={4}
        />
      </Input>
    </VStack>
  );
}
