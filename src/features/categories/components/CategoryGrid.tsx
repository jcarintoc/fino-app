import React from "react";

import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { getIconComponent } from "@/shared/constants/iconMap";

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
        const IconComp = getIconComponent(cat.icon);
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
                <Icon
                  as={IconComp}
                  size="sm"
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
