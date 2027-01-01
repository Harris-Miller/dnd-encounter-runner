import type { FC } from 'react';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

export interface CharacterDeleteDialogProps {
  characterName: null | string;
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  open: boolean;
}

export const CharacterDeleteDialog: FC<CharacterDeleteDialogProps> = ({
  characterName,
  isPending,
  onCancel,
  onConfirm,
  open,
}) => (
  <AlertDialog
    onOpenChange={nextOpen => {
      if (!nextOpen) {
        onCancel();
      }
    }}
    open={open}
  >
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete character</AlertDialogTitle>
        <AlertDialogDescription>
          Delete <strong>{characterName ?? 'this character'}</strong>? This cannot be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <Button disabled={isPending} onClick={onConfirm} variant="destructive">
          Delete
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);
