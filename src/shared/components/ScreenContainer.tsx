import React from 'react';
import { ScrollView, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ScreenContainerProps extends ViewProps {
  children: React.ReactNode;
  scrollable?: boolean;
  className?: string;
  contentClassName?: string;
}

/**
 * Standard safe-area screen wrapper with automatic light/dark background.
 */
export function ScreenContainer({
  children,
  scrollable = false,
  className = '',
  contentClassName = '',
  style,
  ...props
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[{ flex: 1, paddingTop: insets.top }, style]}
      className={`bg-zinc-50 dark:bg-zinc-950 ${className}`}
      {...props}
    >
      {scrollable ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerClassName={`px-4 pb-24 pt-3 ${contentClassName}`}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }} className={`px-4 pt-3 ${contentClassName}`}>
          {children}
        </View>
      )}
    </View>
  );
}
