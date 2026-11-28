import React from 'react';
import { StyleSheet, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Box } from '@/components/ui/box';
import { ScrollView } from '@/components/ui/scroll-view';

interface ScreenContainerProps extends ViewProps {
  children: React.ReactNode;
  scrollable?: boolean;
  scrollEnabled?: boolean;
  className?: string;
  contentClassName?: string;
}

/**
 * Standard safe-area screen wrapper backed by Gluestack Box/ScrollView and semantic tokens.
 */
export function ScreenContainer({
  children,
  scrollable = false,
  scrollEnabled = true,
  className = '',
  contentClassName = '',
  style,
  ...props
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();

  return (
    <Box
      style={StyleSheet.flatten([{ paddingTop: insets.top }, style])}
      className={`flex-1 bg-background ${className}`}
      {...props}
    >
      {scrollable ? (
        <ScrollView
          className="flex-1"
          scrollEnabled={scrollEnabled}
          contentContainerClassName={`px-4 pb-24 pt-3 ${contentClassName}`}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <Box className={`flex-1 px-4 pt-3 ${contentClassName}`}>
          {children}
        </Box>
      )}
    </Box>
  );
}
