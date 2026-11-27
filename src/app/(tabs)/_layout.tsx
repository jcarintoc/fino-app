import {
  IconChartPie,
  IconHome,
  IconPlus,
  IconSettings,
  IconWallet,
} from "@tabler/icons-react-native";
import { Tabs, router } from "expo-router";
import React from "react";
import { Pressable, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type TabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>
>[0];

const TAB_META = {
  index: { label: "Home", href: "/(tabs)" as const, Icon: IconHome },
  analytics: {
    label: "Analytics",
    href: "/(tabs)/analytics" as const,
    Icon: IconChartPie,
  },
  wallets: {
    label: "Wallets",
    href: "/(tabs)/wallets" as const,
    Icon: IconWallet,
  },
  settings: {
    label: "Settings",
    href: "/(tabs)/settings" as const,
    Icon: IconSettings,
  },
} as const;

type TabKey = keyof typeof TAB_META;

function FloatingTabBar({ state }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === "dark";

  const activeColor = "#059669";
  const inactiveColor = isDark ? "#ffffff" : "#000000";

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 20,
        right: 20,
        bottom: Math.max(insets.bottom, 12) + 4,
      }}
    >
      <View
        className="h-14 flex-row items-center justify-between rounded-full bg-white border border-neutral-100 dark:border-neutral-900 dark:bg-neutral-800 shadow-lg  px-2"
        style={{
          overflow: "visible",
        }}
      >
        {state.routes.map((route, index) => {
          if (route.name === "quick-log") {
            return (
              <Pressable
                key={route.key}
                accessibilityRole="button"
                accessibilityLabel="Quick log transaction"
                onPress={() => router.push("/transaction/new")}
                className="mx-1.5 h-14 w-14 items-center justify-center rounded-full bg-primary active:opacity-85"
                style={{
                  transform: [{ translateY: -16 }],
                }}
              >
                <IconPlus size={24} color="#FFFFFF" strokeWidth={2.4} />
              </Pressable>
            );
          }

          const meta = TAB_META[route.name as TabKey];
          if (!meta) return null;

          const isFocused = state.index === index;
          const { Icon, label, href } = meta;
          const tint = isFocused ? activeColor : inactiveColor;

          const onPress = () => {
            if (!isFocused) {
              router.navigate(href);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              className={`h-10 flex-1 items-center justify-center rounded-full ${isFocused ? "bg-neutral-100 dark:bg-neutral-900" : "bg-transparent"}`}
            >
              <Icon
                size={22}
                color={tint}
                strokeWidth={isFocused ? 2.2 : 1.8}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="analytics" options={{ title: "Analytics" }} />
      <Tabs.Screen name="quick-log" options={{ title: "" }} />
      <Tabs.Screen name="wallets" options={{ title: "Wallets" }} />
      <Tabs.Screen name="settings" options={{ title: "Settings" }} />
    </Tabs>
  );
}
