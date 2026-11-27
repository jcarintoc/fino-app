import React from 'react';
import { ScrollView, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
  ...props
}: ScreenContainerProps) {
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className={`flex-1 bg-zinc-50 dark:bg-zinc-950 ${className}`}
      {...props}
    >
      {scrollable ? (
        <ScrollView
          className="flex-1"
          contentContainerClassName={`px-4 pb-24 pt-3 ${contentClassName}`}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View className={`flex-1 px-4 pt-3 ${contentClassName}`}>{children}</View>
      )}
    </SafeAreaView>
  );
}
