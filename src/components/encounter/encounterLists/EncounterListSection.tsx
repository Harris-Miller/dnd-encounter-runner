import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';
import { useId, useState } from 'react';
import type { FC } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

import { mutateCreateEncounter, mutateDeleteEncounter } from '../../../api/encounters';
import type { EncounterListItem } from '../../../api/encounters';
import { EncounterCards } from './EncounterCards';

export interface EncounterListSectionProps {
  campaignId: string;
  encounters: EncounterListItem[];
  isError: boolean;
  isLoading: boolean;
  isOwner?: boolean;
  showHeading?: boolean;
}

export const EncounterListSection: FC<EncounterListSectionProps> = ({
  campaignId,
  encounters,
  isError,
  isLoading,
  isOwner = true,
  showHeading = true,
}) => {
  const navigate = useNavigate();
  const encounterNameInputId = useId();
  const createMutation = useMutation({
    ...mutateCreateEncounter(campaignId),
    mutationKey: ['encounters', 'create', campaignId],
  });
  const deleteMutation = useMutation({ ...mutateDeleteEncounter, mutationKey: ['encounters', 'delete', campaignId] });

  const [createDraft, setCreateDraft] = useState<null | string>(null);
  const createOpen = createDraft !== null;

  const [pendingDeleteId, setPendingDeleteId] = useState<null | string>(null);

  const handleCreateOpen = () => {
    setCreateDraft('');
  };

  const handleCreateClose = () => {
    setCreateDraft(null);
  };

  const handleCreateConfirm = () => {
    const name = (createDraft ?? '').trim();
    const finalName = name === '' ? 'Untitled Encounter' : name;

    createMutation.mutate(
      { name: finalName },
      {
        onSuccess: created => {
          setCreateDraft(null);
          navigate({ params: { encounterId: created.id }, to: '/dashboard/encounters/$encounterId' });
        },
      },
    );
  };

  const handleDeleteRequest = (encounterId: string) => {
    setPendingDeleteId(encounterId);
  };

  const handleDeleteCancel = () => {
    setPendingDeleteId(null);
  };

  const handleDeleteConfirm = () => {
    if (pendingDeleteId == null) return;
    const idToDelete = pendingDeleteId;
    deleteMutation.mutate(idToDelete, {
      onSettled: () => {
        setPendingDeleteId(null);
      },
    });
  };

  const pendingDeleteEncounter = (() => {
    if (pendingDeleteId == null) return null;
    const pending = encounters.find(encounter => encounter.id === pendingDeleteId);
    if (pending == null) {
      throw new Error(`Encounter "${pendingDeleteId}" pending deletion is not in the list`);
    }
    return pending;
  })();

  const newEncounterButton = isOwner ? (
    <Button className="ml-auto" onClick={handleCreateOpen}>
      <PlusIcon data-icon="inline-start" />
      New encounter
    </Button>
  ) : null;

  return (
    <section className="flex flex-col gap-4">
      {showHeading ? (
        <div className="flex items-center gap-4">
          <h3 className="font-heading text-xl font-semibold">Encounters</h3>
          {newEncounterButton}
        </div>
      ) : (
        <div className="flex">{newEncounterButton}</div>
      )}

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : null}

      {isError ? (
        <Alert variant="destructive">
          <AlertDescription>Failed to load encounters.</AlertDescription>
        </Alert>
      ) : null}

      {!isLoading && !isError && encounters.length === 0 && (
        <Alert variant="info">
          <AlertDescription>
            {isOwner ? (
              <>
                No encounters yet. Click <strong>New encounter</strong> to get started.
              </>
            ) : (
              'No encounters in this campaign yet.'
            )}
          </AlertDescription>
        </Alert>
      )}

      {!isLoading && !isError && encounters.length > 0 && (
        <EncounterCards
          encounters={encounters}
          onDeleteRequest={isOwner ? handleDeleteRequest : undefined}
          onSelectEncounter={encounterId => {
            navigate({ params: { encounterId }, to: '/dashboard/encounters/$encounterId' });
          }}
        />
      )}

      <Dialog
        onOpenChange={nextOpen => {
          if (!nextOpen) {
            handleCreateClose();
          }
        }}
        open={createOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New encounter</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor={encounterNameInputId}>Encounter name</FieldLabel>
            <Input
              id={encounterNameInputId}
              onChange={event => {
                setCreateDraft(event.target.value);
              }}
              placeholder="Untitled Encounter"
              value={createDraft ?? ''}
            />
          </Field>
          <DialogFooter>
            <Button onClick={handleCreateClose} variant="outline">
              Cancel
            </Button>
            <Button disabled={createMutation.isPending} onClick={handleCreateConfirm}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        onOpenChange={nextOpen => {
          if (!nextOpen) {
            handleDeleteCancel();
          }
        }}
        open={pendingDeleteId !== null}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete encounter</AlertDialogTitle>
            <AlertDialogDescription>
              Delete <strong>{pendingDeleteEncounter?.name ?? 'this encounter'}</strong>? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button disabled={deleteMutation.isPending} onClick={handleDeleteConfirm} variant="destructive">
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};
