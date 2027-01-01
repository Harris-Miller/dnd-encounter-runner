import { useMutation, useQuery } from '@tanstack/react-query';
import { createFileRoute, getRouteApi, Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeftIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import type { FC } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import type { Character } from '../../../api/characters';
import { mutateDeleteCharacter, mutateUpdateCharacter, queryCharacter } from '../../../api/characters';
import { CharacterDeleteDialog } from '../../../components/characters/CharacterDeleteDialog';
import {
  characterToFormValues,
  isCharacterFormValid,
  parseCharacterForm,
} from '../../../components/characters/characterForm';
import type { CharacterFormValues } from '../../../components/characters/characterForm';
import { CharacterFormFields } from '../../../components/characters/CharacterFormFields';
import { queryClient } from '../../../queryClient';
import { fetchQueryOrNotFound } from '../../../utils/fetchQueryOrNotFound';

const routeApi = getRouteApi('/dashboard/characters/$characterId');

interface CharacterEditFormProps {
  character: Character;
  characterId: string;
}

const CharacterEditForm: FC<CharacterEditFormProps> = ({ character, characterId }) => {
  const [form, setForm] = useState<CharacterFormValues>(() => characterToFormValues(character));
  const updateMutation = useMutation({
    ...mutateUpdateCharacter,
    mutationKey: ['characters', characterId, 'update'],
  });

  const handleSave = () => {
    const parsed = parseCharacterForm(form);
    if (parsed == null) return;

    updateMutation.mutate({
      armorClass: parsed.armorClass,
      id: characterId,
      level: parsed.level,
      maxHitPoints: parsed.maxHitPoints,
      name: parsed.name,
      notes: parsed.notes,
    });
  };

  const formValid = isCharacterFormValid(form);
  const isDirty =
    form.name !== character.name ||
    form.level !== String(character.level) ||
    form.armorClass !== String(character.armorClass) ||
    form.maxHitPoints !== String(character.maxHitPoints) ||
    form.notes !== (character.notes ?? '');

  return (
    <>
      <h2 className="font-heading text-3xl font-semibold">{character.name}</h2>

      <CharacterFormFields disabled={updateMutation.isPending} onChange={setForm} values={form} />

      <div className="flex items-center gap-4">
        <Button disabled={!formValid || !isDirty || updateMutation.isPending} onClick={handleSave}>
          Save changes
        </Button>
        {updateMutation.isError ? (
          <Alert variant="destructive">
            <AlertDescription>Failed to save character.</AlertDescription>
          </Alert>
        ) : null}
      </div>
    </>
  );
};

const CharacterDetailPage: FC = () => {
  const { characterId } = routeApi.useParams();
  const navigate = useNavigate();
  const { data, isError, isLoading } = useQuery(queryCharacter(characterId));
  const deleteMutation = useMutation({
    ...mutateDeleteCharacter,
    mutationKey: ['characters', characterId, 'delete'],
  });

  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleDeleteConfirm = () => {
    deleteMutation.mutate(characterId, {
      onSuccess: () => {
        navigate({ to: '/dashboard/characters' });
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-52" />
        <Skeleton className="h-80" />
      </div>
    );
  }

  if (isError || data == null) {
    return (
      <div className="flex flex-col items-start gap-4">
        <Alert variant="destructive">
          <AlertDescription>Character not found or failed to load.</AlertDescription>
        </Alert>
        <Button nativeButton={false} render={<Link to="/dashboard/characters" />} variant="outline">
          Back to characters
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button nativeButton={false} render={<Link to="/dashboard/characters" />} variant="ghost">
          <ArrowLeftIcon data-icon="inline-start" />
          Characters
        </Button>
        <Button
          className="ml-auto"
          onClick={() => {
            setDeleteOpen(true);
          }}
          variant="destructive"
        >
          <Trash2Icon data-icon="inline-start" />
          Delete
        </Button>
      </div>

      <CharacterEditForm character={data} characterId={characterId} key={`${data.id}-${data.updatedAt}`} />

      <CharacterDeleteDialog
        characterName={data.name}
        isPending={deleteMutation.isPending}
        onCancel={() => {
          setDeleteOpen(false);
        }}
        onConfirm={handleDeleteConfirm}
        open={deleteOpen}
      />
    </div>
  );
};

export const Route = createFileRoute('/dashboard/characters/$characterId')({
  component: CharacterDetailPage,
  loader: async ({ params }) => {
    await fetchQueryOrNotFound(queryClient, queryCharacter(params.characterId));
  },
});
