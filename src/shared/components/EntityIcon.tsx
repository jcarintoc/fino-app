import React from 'react';
import type { TextStyle } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { getIconComponent, ICON_MAP, type IconKey } from '@/shared/constants/iconMap';

interface EntityIconProps {
  icon: string;
  fallbackEmoji?: string;
  iconSize?: 'xs' | 'sm' | 'md' | 'lg';
  emojiSize?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  colorStyle?: TextStyle;
  className?: string;
}

export function EntityIcon({
  icon,
  fallbackEmoji = '💳',
  iconSize = 'md',
  emojiSize = 'xl',
  colorStyle,
  className = 'text-foreground',
}: EntityIconProps) {
  if (icon in ICON_MAP) {
    return (
      <Icon
        as={getIconComponent(icon as IconKey)}
        size={iconSize}
        style={colorStyle}
        className={colorStyle ? '' : className}
      />
    );
  }
  return <Text size={emojiSize}>{icon || fallbackEmoji}</Text>;
}
