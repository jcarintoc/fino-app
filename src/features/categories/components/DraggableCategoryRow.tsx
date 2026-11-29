import { IconArchive, IconGripVertical, IconPencil } from '@tabler/icons-react-native';
import React from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  type SharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { Box } from '@/components/ui/box';
import { Button, ButtonIcon } from '@/components/ui/button';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { EntityIcon } from '@/shared/components/EntityIcon';
import { formatMoney } from '@/shared/utils/money';

import type { Category } from '../types/category.types';

export const CATEGORY_ROW_HEIGHT = 56;

interface DraggableCategoryRowProps {
  category: Category;
  index: number;
  totalCount: number;
  currencySymbol: string;
  currencyDecimals: number;
  activeDragIndex: SharedValue<number>;
  dragY: SharedValue<number>;
  onDragStateChange: (dragging: boolean) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onEdit: (category: Category) => void;
  onArchive: (category: Category) => void;
}

export function DraggableCategoryRow({
  category,
  index,
  totalCount,
  currencySymbol,
  currencyDecimals,
  activeDragIndex,
  dragY,
  onDragStateChange,
  onReorder,
  onEdit,
  onArchive,
}: DraggableCategoryRowProps) {
  const canDrag = totalCount > 1;

  const pan = Gesture.Pan()
    .enabled(canDrag)
    .minDistance(2)
    .onStart(() => {
      activeDragIndex.set(index);
      dragY.set(0);
      runOnJS(onDragStateChange)(true);
    })
    .onUpdate((e) => {
      dragY.set(e.translationY);
    })
    .onEnd((e) => {
      const target = Math.max(
        0,
        Math.min(totalCount - 1, index + Math.round(e.translationY / CATEGORY_ROW_HEIGHT)),
      );
      if (target !== index) {
        runOnJS(onReorder)(index, target);
      } else {
        activeDragIndex.set(-1);
        dragY.set(0);
      }
    })
    .onFinalize(() => {
      runOnJS(onDragStateChange)(false);
    });

  const animatedStyle = useAnimatedStyle(() => {
    const activeIndex = activeDragIndex.get();
    const currentDragY = dragY.get();
    if (activeIndex === -1) {
      return { transform: [{ translateY: 0 }], zIndex: 0 };
    }
    if (activeIndex === index) {
      return { transform: [{ translateY: currentDragY }], zIndex: 50 };
    }
    const target = Math.max(
      0,
      Math.min(totalCount - 1, activeIndex + Math.round(currentDragY / CATEGORY_ROW_HEIGHT)),
    );
    let shift = 0;
    if (activeIndex < target && index > activeIndex && index <= target) {
      shift = -CATEGORY_ROW_HEIGHT;
    } else if (activeIndex > target && index >= target && index < activeIndex) {
      shift = CATEGORY_ROW_HEIGHT;
    }
    return {
      transform: [{ translateY: withTiming(shift, { duration: 150 }) }],
      zIndex: 0,
    };
  });

  return (
    <Animated.View style={animatedStyle}>
      <HStack className="h-[56px] items-center justify-between bg-card px-4">
        <HStack space="sm" className="flex-1 items-center pr-2">
          {canDrag ? (
            <GestureDetector gesture={pan}>
              <Box
                className="h-9 w-7 items-center justify-center"
                accessibilityLabel={`Drag to reorder ${category.name}`}
              >
                <Icon as={IconGripVertical} size="sm" className="text-muted-foreground" />
              </Box>
            </GestureDetector>
          ) : null}

          <Box className="h-8 w-8 items-center justify-center rounded-lg bg-muted">
            <EntityIcon
              icon={category.icon}
              fallbackEmoji="🏷️"
              iconSize="sm"
              emojiSize="md"
            />
          </Box>
          <VStack className="flex-1">
            <Text
              size="sm"
              isTruncated
              numberOfLines={1}
              className="font-medium text-foreground"
            >
              {category.name}
            </Text>
            {category.type === 'expense' &&
            category.monthlyBudgetMinor &&
            category.monthlyBudgetMinor > 0 ? (
              <Text size="xs" className="text-muted-foreground">
                Budget:{' '}
                {formatMoney(
                  category.monthlyBudgetMinor,
                  currencySymbol,
                  currencyDecimals,
                )}{' '}
                / mo
              </Text>
            ) : null}
          </VStack>
        </HStack>

        <HStack space="xs" className="items-center">
          <Button
            variant="ghost"
            size="icon"
            onPress={() => onEdit(category)}
            accessibilityLabel={`Edit ${category.name}`}
          >
            <ButtonIcon
              as={IconPencil}
              className={category.monthlyBudgetMinor ? 'text-primary' : 'text-muted-foreground'}
            />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onPress={() => onArchive(category)}
            accessibilityLabel="Archive category"
          >
            <ButtonIcon as={IconArchive} className="text-muted-foreground" />
          </Button>
        </HStack>
      </HStack>
    </Animated.View>
  );
}
