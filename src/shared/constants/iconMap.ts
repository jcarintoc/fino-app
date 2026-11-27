import {
  IconBolt,
  IconBriefcase,
  IconBuildingBank,
  IconCar,
  IconCash,
  IconCoins,
  IconCreditCard,
  IconDeviceGamepad2,
  IconDeviceLaptop,
  IconGift,
  IconHeartbeat,
  IconHome,
  IconShoppingBag,
  IconShoppingCart,
  IconTag,
  IconToolsKitchen2,
  IconWallet,
  type IconProps,
} from '@tabler/icons-react-native';
import React, { type ComponentType } from 'react';

export type TablerIconComponent = ComponentType<IconProps>;

export const ICON_MAP = {
  cash: IconCash,
  bank: IconBuildingBank,
  card: IconCreditCard,
  wallet: IconWallet,
  piggy: IconCoins,
  food: IconToolsKitchen2,
  groceries: IconShoppingCart,
  transport: IconCar,
  bills: IconBolt,
  shopping: IconShoppingBag,
  health: IconHeartbeat,
  entertainment: IconDeviceGamepad2,
  salary: IconBriefcase,
  freelance: IconDeviceLaptop,
  gift: IconGift,
  home: IconHome,
  tag: IconTag,
} as const satisfies Record<string, TablerIconComponent>;

export type IconKey = keyof typeof ICON_MAP;

export const COLOR_PALETTE = [
  '#10B981',
  '#3B82F6',
  '#8B5CF6',
  '#F59E0B',
  '#EF4444',
  '#EC4899',
  '#06B6D4',
  '#6366F1',
  '#64748B',
] as const;

export function getIconComponent(key: string): TablerIconComponent {
  return key in ICON_MAP ? ICON_MAP[key as IconKey] : IconTag;
}

export function DbIcon({
  name,
  size = 20,
  color,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  return React.createElement(getIconComponent(name), { size, color });
}
