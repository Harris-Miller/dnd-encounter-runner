import { useMutation, useQuery } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import * as Arr from '@ts-fns/stdlib/array';
import { PlusIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import type { FC } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { mutateCreateCharacter, mutateDeleteCharacter, queryCharactersList } from '../../../api/characters';
import { CharacterDeleteDialog } from '../../../components/characters/CharacterDeleteDialog';
import {
  emptyCharacterFormValues,
  isCharacterFormValid,
  parseCharacterForm,
} from '../../../components/characters/characterForm';
import type { CharacterFormValues } from '../../../components/characters/characterForm';
import { CharacterFormFields } from '../../../components/characters/CharacterFormFields';
import { RouterLink } from '../../../components/RouterLink';
import { queryClient } from '../../../queryClient';

const formatTimestamp = (raw: string): string => {
  if (raw === '') return '';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleString();
};

const CharactersPage: FC = () => {
  const navigate = useNavigate();
  const { data, isError, isLoading } = useQuery(queryCharactersList);
  const createMutation = useMutation({ ...mutateCreateCharacter, mutationKey: ['characters', 'create'] });
  const deleteMutation = useMutation({ ...mutateDeleteCharacter, mutationKey: ['characters', 'delete'] });

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CharacterFormValues>(emptyCharacterFormValues);
  const [pendingDeleteId, setPendingDeleteId] = useState<null | string>(null);

  const handleCreateOpen = () => {
    setCreateForm(emptyCharacterFormValues());
    setCreateOpen(true);
  };

  const handleCreateClose = () => {
    setCreateOpen(false);
  };

  const handleCreateConfirm = () => {
    const parsed = parseCharacterForm(createForm);
    if (parsed == null) return;

    createMutation.mutate(parsed, {
      onSuccess: created => {
        setCreateOpen(false);
        navigate({ params: { characterId: created.id }, to: '/dashboard/characters/$characterId' });
      },
    });
  };

  const handleDeleteRequest = (characterId: string) => {
    setPendingDeleteId(characterId);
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

  const characters = data ?? [];
  const pendingDeleteCharacter = (() => {
    if (pendingDeleteId == null) return null;
    const found = Arr.find(characters, character => character.id === pendingDeleteId);
    return found instanceof Error ? null : found;
  })();
  const createFormValid = isCharacterFormValid(createForm);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <h2 className="font-heading text-3xl font-semibold">Characters</h2>
        <Button className="ml-auto" onClick={handleCreateOpen}>
          <PlusIcon data-icon="inline-start" />
          New character
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : null}

      {isError ? (
        <Alert variant="destructive">
          <AlertDescription>Failed to load characters.</AlertDescription>
        </Alert>
      ) : null}

      {!isLoading && !isError && characters.length === 0 && (
        <Alert variant="info">
          <AlertDescription>
            No characters yet. Click <strong>New character</strong> to add one to your roster.
          </AlertDescription>
        </Alert>
      )}

      {!isLoading && !isError && characters.length > 0 && (
        <div className="flex flex-col gap-4">
          {Arr.map(characters, character => (
            <Card className="flex-row items-center gap-2 py-0 pr-2" key={character.id}>
              <RouterLink
                className="flex min-w-0 grow flex-col gap-1 p-4 text-foreground hover:bg-muted/50 hover:no-underline"
                params={{ characterId: character.id }}
                to="/dashboard/characters/$characterId"
              >
                <span className="font-heading text-lg font-medium">{character.name}</span>
                <span className="text-sm text-muted-foreground">
                  Level {String(character.level)} · AC {String(character.armorClass)} · {String(character.maxHitPoints)}{' '}
                  HP · Updated {formatTimestamp(character.updatedAt)}
                </span>
                {character.notes != null && character.notes !== '' && (
                  <span className="truncate text-sm text-muted-foreground">{character.notes}</span>
                )}
              </RouterLink>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      aria-label="Delete character"
                      onClick={() => {
                        handleDeleteRequest(character.id);
                      }}
                      size="icon"
                      variant="destructive"
                    />
                  }
                >
                  <Trash2Icon />
                </TooltipTrigger>
                <TooltipContent>Delete character</TooltipContent>
              </Tooltip>
            </Card>
          ))}
        </div>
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
            <DialogTitle>New character</DialogTitle>
          </DialogHeader>
          <CharacterFormFields disabled={createMutation.isPending} onChange={setCreateForm} values={createForm} />
          <DialogFooter>
            <Button onClick={handleCreateClose} variant="outline">
              Cancel
            </Button>
            <Button disabled={!createFormValid || createMutation.isPending} onClick={handleCreateConfirm}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CharacterDeleteDialog
        characterName={pendingDeleteCharacter?.name ?? null}
        isPending={deleteMutation.isPending}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        open={pendingDeleteId !== null}
      />
    </div>
  );
};

export const Route = createFileRoute('/dashboard/characters/')({
  component: CharactersPage,
  loader: async () => {
    await queryClient.ensureQueryData(queryCharactersList);
  },
});
