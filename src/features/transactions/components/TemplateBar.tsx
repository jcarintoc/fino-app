import { IconBookmark } from '@tabler/icons-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView } from 'react-native';

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { Box } from '@/components/ui/box';
import { Button, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { dbEvents } from '@/shared/events/dbEvents';

import { templateRepo, type TransactionTemplate } from '../api/templateRepo';

interface TemplateBarProps {
  onApply: (template: TransactionTemplate) => void;
}

export function TemplateBar({ onApply }: TemplateBarProps) {
  const [templates, setTemplates] = useState<TransactionTemplate[]>([]);
  const [pendingDelete, setPendingDelete] = useState<TransactionTemplate | null>(null);

  const reload = useCallback(async () => {
    setTemplates(await templateRepo.list());
  }, []);

  useEffect(() => {
    void Promise.resolve().then(reload);
    const unsubTpl = dbEvents.subscribe('templates', reload);
    const unsubAcc = dbEvents.subscribe('accounts', reload);
    return () => {
      unsubTpl();
      unsubAcc();
    };
  }, [reload]);

  if (templates.length === 0) return null;

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mb-3 grow-0"
        contentContainerStyle={{ gap: 6 }}
      >
        <HStack space="xs" className="items-center">
          {templates.map((tpl) => (
            <Pressable
              key={tpl.id}
              onPress={() => onApply(tpl)}
              onLongPress={() => setPendingDelete(tpl)}
              className="flex-row items-center gap-2 rounded-full border border-border bg-card py-1.5 pl-2 pr-3 data-[active=true]:bg-muted"
            >
              <Box className="h-7 w-7 items-center justify-center rounded-full bg-muted">
                <Icon as={IconBookmark} size="sm" className="text-foreground" />
              </Box>
              <Text size="xs" className="font-medium text-foreground">
                {tpl.label}
              </Text>
            </Pressable>
          ))}
        </HStack>
      </ScrollView>

      <AlertDialog
        isOpen={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
      >
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Heading size="lg" className="text-foreground">
              Remove template?
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="mt-2 mb-4">
            <Text size="sm" className="text-muted-foreground">
              Remove &ldquo;{pendingDelete?.label}&rdquo; from your quick templates? Past entries won&apos;t be affected.
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button
              variant="outline"
              size="sm"
              onPress={() => setPendingDelete(null)}
            >
              <ButtonText>Cancel</ButtonText>
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onPress={async () => {
                if (pendingDelete) {
                  await templateRepo.remove(pendingDelete.id);
                  setPendingDelete(null);
                }
              }}
            >
              <ButtonText>Remove</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
