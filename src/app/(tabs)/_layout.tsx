import {
  IconChartPie,
  IconHome,
  IconPlus,
  IconSettings,
  IconWallet,
} from '@tabler/icons-react-native';
import { Tabs, router } from 'expo-router';
import React from 'react';
import { useColorScheme } from 'react-native';

import { Box } from '@/components/ui/box';
import { Icon } from '@/components/ui/icon';

export default function TabsLayout() {
  const isDark = useColorScheme() === 'dark';

  const activeTint = '#10B981';
  const inactiveTint = isDark ? '#A1A1AA' : '#71717A';
  const tabBg = isDark ? '#09090B' : '#FFFFFF';
  const borderColor = isDark ? '#27272A' : '#E4E4E7';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: activeTint,
        tabBarInactiveTintColor: inactiveTint,
        tabBarStyle: {
          backgroundColor: tabBg,
          borderTopColor: borderColor,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <IconHome size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Analytics',
          tabBarIcon: ({ color, size }) => <IconChartPie size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="quick-log"
        options={{
          title: '',
          tabBarLabel: () => null,
          tabBarIcon: () => (
            <Box className="-mt-3 h-12 w-12 items-center justify-center rounded-full bg-primary shadow-sm">
              <Icon as={IconPlus} size="xl" className="text-primary-foreground" />
            </Box>
          ),
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/transaction/new');
          },
        }}
      />
      <Tabs.Screen
        name="wallets"
        options={{
          title: 'Wallets',
          tabBarIcon: ({ color, size }) => <IconWallet size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => <IconSettings size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
