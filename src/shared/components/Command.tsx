import { IconSearch, IconX } from "@tabler/icons-react-native";
import React from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable as RNPressable,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Box } from "@/components/ui/box";
import { Divider } from "@/components/ui/divider";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Input, InputField } from "@/components/ui/input";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";

interface CommandDialogProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function CommandDialog({
  isOpen,
  onClose,
  children,
}: CommandDialogProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Box className="flex-1 bg-black/50">
          <RNPressable style={StyleSheet.absoluteFill} onPress={onClose} />
          <Box
            style={{
              marginTop: insets.top + 12,
              marginBottom: Math.max(insets.bottom, 16) + 12,
              maxHeight: "84%",
            }}
            className="mx-4 overflow-hidden rounded-2xl border border-border bg-popover"
          >
            {children}
          </Box>
        </Box>
      </KeyboardAvoidingView>
    </Modal>
  );
}

interface CommandInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClose?: () => void;
}

export function CommandInput({
  value,
  onChangeText,
  placeholder = "Type a command or search...",
  onClose,
}: CommandInputProps) {
  return (
    <>
      <HStack space="sm" className="items-center px-3.5 py-1.5">
        <Icon as={IconSearch} size="md" className="text-muted-foreground" />
        <Input className="h-10 flex-1 border-0 bg-transparent px-0">
          <InputField
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            autoFocus
            returnKeyType="search"
          />
        </Input>
        {value.length > 0 ? (
          <Pressable
            onPress={() => onChangeText("")}
            accessibilityLabel="Clear search"
            className="rounded-md p-1.5 data-[active=true]:bg-muted"
          >
            <Icon as={IconX} size="sm" className="text-muted-foreground" />
          </Pressable>
        ) : onClose ? (
          <Pressable
            onPress={onClose}
            accessibilityLabel="Close search"
            className="rounded-md p-1.5 data-[active=true]:bg-muted"
          >
            <Icon as={IconX} size="sm" className="text-muted-foreground" />
          </Pressable>
        ) : null}
      </HStack>
      <Divider />
    </>
  );
}

interface CommandItemProps {
  label: React.ReactNode;
  subtitle?: string;
  trailing?: React.ReactNode;
  leading?: React.ReactNode;
  onPress: () => void;
}

export function CommandItem({
  label,
  subtitle,
  trailing,
  leading,
  onPress,
}: CommandItemProps) {
  return (
    <Pressable
      onPress={onPress}
      className="mx-1.5 rounded-xl px-2.5 py-2.5 data-[active=true]:bg-muted"
    >
      <HStack space="sm" className="items-center justify-between">
        <HStack space="sm" className="flex-1 items-center pr-2">
          {leading}
          <VStack className="flex-1">
            {typeof label === "string" ? (
              <Text
                size="sm"
                isTruncated
                numberOfLines={1}
                className="font-medium text-foreground translate-y-2"
              >
                {label}
              </Text>
            ) : (
              label
            )}
            {subtitle ? (
              <Text
                size="2xs"
                isTruncated
                numberOfLines={1}
                className="text-muted-foreground"
              >
                {subtitle}
              </Text>
            ) : null}
          </VStack>
        </HStack>
        {trailing}
      </HStack>
    </Pressable>
  );
}
