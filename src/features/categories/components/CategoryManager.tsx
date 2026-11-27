import { IconArchive, IconArchiveOff, IconPlus } from '@tabler/icons-react-native';
import React, { useState } from 'react';

import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { COLOR_PALETTE, ICON_MAP, getIconComponent, type IconKey } from '@/shared/constants/iconMap';

import { categoryRepo } from '../api/categoryRepo';
import { useCategories } from '../hooks/useCategories';
import type { CategoryType } from '../types/category.types';

const CATEGORY_ICONS: IconKey[] = [
  'food',
  'groceries',
  'transport',
  'bills',
  'shopping',
  'health',
  'entertainment',
  'salary',
  'freelance',
  'gift',
  'home',
  'tag',
];

export function CategoryManager() {
  const [activeType, setActiveType] = useState<CategoryType>('expense');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<IconKey>('tag');
  const [color, setColor] = useState<string>(COLOR_PALETTE[0]);

  const { categories } = useCategories({ type: activeType, includeArchived: true });

  async function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) return;
    await categoryRepo.create({
      name: trimmed,
      type: activeType,
      icon,
      color,
    });
    setName('');
    setShowAdd(false);
  }

  return (
    <Card className="rounded-2xl">
      <VStack space="md">
        <HStack className="items-center justify-between">
          <Heading size="md" className="text-foreground">
            Categories
          </Heading>
          <Button
            size="sm"
            variant={showAdd ? 'outline' : 'secondary'}
            onPress={() => setShowAdd((v) => !v)}
            className="rounded-lg"
          >
            {!showAdd ? <ButtonIcon as={IconPlus} /> : null}
            <ButtonText>{showAdd ? 'Cancel' : 'Add'}</ButtonText>
          </Button>
        </HStack>

        <Box className="rounded-xl bg-muted p-1">
          <HStack space="xs">
            {(['expense', 'income'] as const).map((type) => {
              const active = activeType === type;
              return (
                <Pressable
                  key={type}
                  onPress={() => setActiveType(type)}
                  className={`flex-1 items-center rounded-lg py-1.5 ${
                    active ? 'border border-border bg-card' : 'border border-transparent'
                  }`}
                >
                  <Text
                    size="xs"
                    bold
                    className={`capitalize ${
                      active ? 'text-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    {type}
                  </Text>
                </Pressable>
              );
            })}
          </HStack>
        </Box>

        {showAdd ? (
          <Box className="rounded-xl border border-border p-3">
            <VStack space="md">
              <Input className="h-10 rounded-xl bg-background">
                <InputField
                  value={name}
                  onChangeText={setName}
                  placeholder="Category name"
                />
              </Input>

              <HStack space="xs" className="flex-wrap">
                {CATEGORY_ICONS.map((key) => {
                  const IconComp = ICON_MAP[key];
                  const selected = icon === key;
                  return (
                    <Pressable
                      key={key}
                      onPress={() => setIcon(key)}
                      className={`h-9 w-9 items-center justify-center rounded-lg border data-[active=true]:opacity-80 ${
                        selected
                          ? 'border-primary bg-primary/10'
                          : 'border-border bg-card'
                      }`}
                    >
                      <Icon
                        as={IconComp}
                        size="md"
                        className={selected ? 'text-primary' : 'text-muted-foreground'}
                      />
                    </Pressable>
                  );
                })}
              </HStack>

              <HStack space="xs" className="flex-wrap">
                {COLOR_PALETTE.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => setColor(c)}
                    className={`h-7 w-7 rounded-full border-2 ${
                      color === c ? 'border-foreground' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </HStack>

              <Button
                size="default"
                onPress={handleAdd}
                isDisabled={!name.trim()}
                className="w-full rounded-xl"
              >
                <ButtonText>Save Category</ButtonText>
              </Button>
            </VStack>
          </Box>
        ) : null}

        <VStack space="xs">
          {categories.map((cat) => {
            const IconComp = getIconComponent(cat.icon);
            return (
              <Box
                key={cat.id}
                className="rounded-xl bg-muted/60 px-3 py-2.5"
              >
                <HStack className="items-center justify-between">
                  <HStack space="sm" className="flex-1 items-center pr-2">
                    <Box className="h-8 w-8 items-center justify-center rounded-full bg-muted">
                      <Icon as={IconComp} size="sm" className="text-foreground" />
                    </Box>
                    <Text
                      size="sm"
                      strikeThrough={cat.isArchived}
                      isTruncated
                      numberOfLines={1}
                      className={`font-medium ${
                        cat.isArchived ? 'text-muted-foreground' : 'text-foreground'
                      }`}
                    >
                      {cat.name}
                    </Text>
                  </HStack>

                  <Button
                    variant="ghost"
                    size="icon"
                    onPress={() => categoryRepo.setArchived(cat.id, !cat.isArchived)}
                    accessibilityLabel={
                      cat.isArchived ? 'Unarchive category' : 'Archive category'
                    }
                  >
                    <ButtonIcon
                      as={cat.isArchived ? IconArchiveOff : IconArchive}
                      className={
                        cat.isArchived ? 'text-primary' : 'text-muted-foreground'
                      }
                    />
                  </Button>
                </HStack>
              </Box>
            );
          })}
        </VStack>
      </VStack>
    </Card>
  );
}
