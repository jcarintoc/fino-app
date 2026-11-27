import React from 'react';
import { Pressable, Text, type PressableProps } from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  variant?: ButtonVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, { container: string; text: string }> = {
  primary: {
    container: 'bg-emerald-600 active:bg-emerald-700 dark:bg-emerald-500',
    text: 'text-white',
  },
  secondary: {
    container: 'bg-zinc-200 active:bg-zinc-300 dark:bg-zinc-800 dark:active:bg-zinc-700',
    text: 'text-zinc-900 dark:text-zinc-100',
  },
  danger: {
    container: 'bg-rose-600 active:bg-rose-700 dark:bg-rose-500',
    text: 'text-white',
  },
  ghost: {
    container: 'bg-transparent active:bg-zinc-100 dark:active:bg-zinc-800',
    text: 'text-zinc-700 dark:text-zinc-300',
  },
};

/**
 * Tactile, accessible button primitive with NativeWind variants.
 */
export function Button({
  label,
  variant = 'primary',
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  const styles = VARIANT_CLASSES[variant];

  return (
    <Pressable
      disabled={disabled}
      className={`items-center justify-center rounded-xl px-4 py-3.5 ${styles.container} ${
        disabled ? 'opacity-50' : ''
      } ${className}`}
      {...props}
    >
      <Text className={`text-base font-semibold ${styles.text}`}>{label}</Text>
    </Pressable>
  );
}
