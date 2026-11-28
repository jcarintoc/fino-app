import React from "react";

import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { EntityIcon } from "@/shared/components/EntityIcon";

import { useCategories } from "../hooks/useCategories";
import type { CategoryType } from "../types/category.types";

interface CategoryGridProps {
  type: CategoryType;
  selectedId: string | null;
  onSelect: (categoryId: string) => void;
}

export function CategoryGrid({
  type,
  selectedId,
  onSelect,
}: CategoryGridProps) {
  const { categories } = useCategories({ type });

  return (
    <Box className="flex-row flex-wrap gap-2">
      {categories.map((cat) => {
        const isSelected = cat.id === selectedId;

        return (
          <Pressable
            key={cat.id}
            onPress={() => onSelect(cat.id)}
            className={`w-[31.5%] rounded-2xl border p-3 data-[active=true]:opacity-80 ${
              isSelected
                ? "border-primary bg-accent"
                : "border-border bg-card"
            }`}
          >
            <VStack space="xs" className="items-start">
              <Box
                className={`h-8 w-8 items-center justify-center rounded-full ${
                  isSelected ? "bg-primary" : "bg-muted"
                }`}
              >
                <EntityIcon
                  icon={cat.icon}
                  fallbackEmoji="🏷️"
                  iconSize="sm"
                  emojiSize="md"
                  className={
                    isSelected ? "text-primary-foreground" : "text-muted-foreground"
                  }
                />
              </Box>
              <Text
                size="xs"
                isTruncated
                numberOfLines={1}
                className={`text-center ${
                  isSelected
                    ? "font-semibold text-foreground"
                    : "font-medium text-foreground"
                }`}
              >
                {cat.name}
              </Text>
            </VStack>
          </Pressable>
        );
      })}
    </Box>
  );
}
