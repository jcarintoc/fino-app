import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
} from "@tabler/icons-react-native";
import { router } from "expo-router";
import React from "react";

import { Box } from "@/components/ui/box";
import { Button, ButtonIcon } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import type { TablerIconComponent } from "@/shared/constants/iconMap";

interface SettingsHeaderProps {
  title: string;
  right?: React.ReactNode;
}

export function SettingsHeader({ title, right }: SettingsHeaderProps) {
  return (
    <HStack className="items-center justify-between pb-1">
      <HStack space="sm" className="flex-1 items-center pr-2">
        <Button
          variant="ghost"
          size="icon"
          onPress={() => router.back()}
          accessibilityLabel="Back"
          className="-ml-2"
        >
          <ButtonIcon as={IconChevronLeft} className="text-foreground" />
        </Button>
        <Heading
          size="xl"
          bold
          isTruncated
          numberOfLines={1}
          className="text-foreground"
        >
          {title}
        </Heading>
      </HStack>
      {right}
    </HStack>
  );
}

interface SettingsGroupProps {
  title?: string;
  footer?: string;
  children: React.ReactNode;
}

export function SettingsGroup({ title, footer, children }: SettingsGroupProps) {
  const items = React.Children.toArray(children).filter(Boolean);

  return (
    <VStack space="sm">
      {title ? (
        <Text
          size="xs"
          bold
          className="px-1 uppercase tracking-wider text-muted-foreground"
        >
          {title}
        </Text>
      ) : null}
      <Box className="overflow-hidden rounded-2xl border border-border bg-card">
        {items.map((child, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 ? <Divider /> : null}
            {child}
          </React.Fragment>
        ))}
      </Box>
      {footer ? (
        <Text size="2xs" className="px-1 text-muted-foreground">
          {footer}
        </Text>
      ) : null}
    </VStack>
  );
}

interface SettingsRowProps {
  label: string;
  subtitle?: string;
  value?: string;
  icon?: TablerIconComponent;
  selected?: boolean;
  trailing?: React.ReactNode;
  destructive?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}

export function SettingsRow({
  label,
  subtitle,
  value,
  icon: RowIcon,
  selected,
  trailing,
  destructive = false,
  disabled = false,
  onPress,
}: SettingsRowProps) {
  const content = (
    <HStack
      space="md"
      className={`min-h-[54px] items-center justify-between px-4 py-3 ${
        disabled ? "opacity-50" : ""
      }`}
    >
      <HStack space="md" className="flex-1 items-center pr-2">
        {RowIcon ? (
          <Box className="h-8 w-8 items-center justify-center rounded-lg bg-muted">
            <Icon
              as={RowIcon}
              size="sm"
              className={destructive ? "text-destructive" : "text-foreground"}
            />
          </Box>
        ) : null}
        <VStack className="flex-1 gap-0.5">
          <Text
            size="sm"
            className={`font-medium leading-tight ${
              destructive ? "text-destructive" : "text-foreground"
            }`}
          >
            {label}
          </Text>
          {subtitle ? (
            <Text size="2xs" className="leading-tight text-muted-foreground">
              {subtitle}
            </Text>
          ) : null}
        </VStack>
      </HStack>

      {trailing ? (
        trailing
      ) : selected !== undefined ? (
        selected ? (
          <Icon as={IconCheck} size="sm" className="text-primary" />
        ) : null
      ) : (
        <HStack space="xs" className="items-center">
          {value ? (
            <Text size="sm" className="text-muted-foreground">
              {value}
            </Text>
          ) : null}
          {onPress ? (
            <Icon
              as={IconChevronRight}
              size="sm"
              className="text-muted-foreground"
            />
          ) : null}
        </HStack>
      )}
    </HStack>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className="data-[active=true]:bg-muted"
    >
      {content}
    </Pressable>
  );
}
