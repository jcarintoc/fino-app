'use client';
import React from 'react';
import { Pressable, View, type PressableProps } from 'react-native';
import { tva, type VariantProps } from '@gluestack-ui/utils/nativewind-utils';

const switchTrackStyle = tva({
  base: 'h-7 w-12 flex-row items-center rounded-full p-0.5 web:cursor-pointer data-[disabled=true]:opacity-40',
  variants: {
    size: {
      sm: 'scale-[0.75]',
      md: '',
      lg: 'scale-[1.25]',
    },
    checked: {
      true: 'justify-end bg-primary',
      false: 'justify-start bg-input',
    },
  },
  defaultVariants: {
    size: 'md',
    checked: false,
  },
});

const switchThumbStyle = tva({
  base: 'h-6 w-6 rounded-full bg-background',
});

type ISwitchProps = Omit<PressableProps, 'onPress' | 'children'> &
  Omit<VariantProps<typeof switchTrackStyle>, 'checked'> & {
    value?: boolean;
    onValueChange?: (value: boolean) => void;
    isDisabled?: boolean;
    className?: string;
  };

const Switch = React.forwardRef<React.ComponentRef<typeof Pressable>, ISwitchProps>(
  function Switch(
    {
      className,
      size = 'md',
      value = false,
      onValueChange,
      disabled,
      isDisabled,
      ...props
    },
    ref
  ) {
    const isOff = Boolean(disabled || isDisabled);

    return (
      <Pressable
        ref={ref}
        accessibilityRole="switch"
        accessibilityState={{ checked: Boolean(value), disabled: isOff }}
        disabled={isOff}
        onPress={() => onValueChange?.(!value)}
        className={switchTrackStyle({ size, checked: Boolean(value), class: className })}
        {...props}
      >
        <View className={switchThumbStyle({})} />
      </Pressable>
    );
  }
);

Switch.displayName = 'Switch';
export { Switch };
