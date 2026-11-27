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
import { type ComponentType } from 'react';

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

export const DEFAULT_ENTITY_COLOR = 'default';

export function getIconComponent(key: string): TablerIconComponent {
  return key in ICON_MAP ? ICON_MAP[key as IconKey] : IconTag;
}
