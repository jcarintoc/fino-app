import {
  IconChartPie,
  IconHome,
  IconPlus,
  IconSettings,
  IconWallet,
} from '@tabler/icons-react-native';
import { Tabs, router } from 'expo-router';
import React from 'react';
import { View, useColorScheme } from 'react-native';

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
            <View className="-mt-3 h-12 w-12 items-center justify-center rounded-full bg-emerald-600 shadow-sm dark:bg-emerald-500">
              <IconPlus size={26} color="#FFFFFF" strokeWidth={2.5} />
            </View>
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
