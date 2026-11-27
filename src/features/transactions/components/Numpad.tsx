import { IconBackspace } from '@tabler/icons-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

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
    <View className="gap-2">
      {ROWS.map((row, rowIndex) => (
        <View key={rowIndex} className="flex-row gap-2">
          {row.map((key) => {
            if (key === '.' && !allowDecimal) {
              return (
                <Pressable
                  key="clear"
                  onPress={() => onChange('0')}
                  className="h-12 flex-1 items-center justify-center rounded-xl bg-zinc-200 active:bg-zinc-300 dark:bg-zinc-800 dark:active:bg-zinc-700"
                >
                  <Text className="text-base font-semibold text-zinc-700 dark:text-zinc-300">
                    C
                  </Text>
                </Pressable>
              );
            }

            return (
              <Pressable
                key={key}
                onPress={() => handleKey(key)}
                onLongPress={key === 'back' ? () => onChange('0') : undefined}
                className="h-12 flex-1 items-center justify-center rounded-xl bg-zinc-200/80 active:bg-zinc-300 dark:bg-zinc-800/90 dark:active:bg-zinc-700"
              >
                {key === 'back' ? (
                  <IconBackspace size={22} color="#71717A" />
                ) : (
                  <Text className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                    {key}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
