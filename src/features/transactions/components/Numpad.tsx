import { IconBackspace } from '@tabler/icons-react-native';
import React from 'react';

import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';

interface NumpadProps {
  value: string;
  onChange: (next: string) => void;
  allowDecimal?: boolean;
  maxDecimals?: number;
}

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'back'],
] as const;

export function Numpad({
  value,
  onChange,
  allowDecimal = true,
  maxDecimals = 2,
}: NumpadProps) {
  function handleKey(key: string) {
    if (key === 'back') {
      onChange(value.length > 1 ? value.slice(0, -1) : '0');
      return;
    }

    if (key === '.') {
      if (!allowDecimal || value.includes('.')) return;
      onChange(`${value}.`);
      return;
    }

    if (value === '0') {
      onChange(key);
      return;
    }

    const dotIndex = value.indexOf('.');
    if (dotIndex !== -1 && value.length - dotIndex - 1 >= maxDecimals) {
      return;
    }

    if (value.replace('.', '').length >= 9) return;
    onChange(`${value}${key}`);
  }

  return (
    <VStack space="xs">
      {ROWS.map((row, rowIndex) => (
        <HStack key={rowIndex} space="xs">
          {row.map((key) => {
            if (key === '.' && !allowDecimal) {
              return (
                <Pressable
                  key="clear"
                  onPress={() => onChange('0')}
                  className="h-12 flex-1 items-center justify-center rounded-xl bg-muted data-[active=true]:bg-muted/60"
                >
                  <Text size="md" bold className="text-muted-foreground">
                    C
                  </Text>
                </Pressable>
              );
            }

            const isUtility = key === 'back' || key === '.';

            return (
              <Pressable
                key={key}
                onPress={() => handleKey(key)}
                onLongPress={key === 'back' ? () => onChange('0') : undefined}
                className={`h-12 flex-1 items-center justify-center rounded-xl border ${
                  isUtility
                    ? 'border-transparent bg-muted data-[active=true]:bg-muted/60'
                    : 'border-border bg-card data-[active=true]:bg-muted'
                }`}
              >
                {key === 'back' ? (
                  <Icon
                    as={IconBackspace}
                    size="lg"
                    className="text-muted-foreground"
                  />
                ) : (
                  <Text size="xl" bold className="tabular-nums text-foreground">
                    {key}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </HStack>
      ))}
    </VStack>
  );
}
