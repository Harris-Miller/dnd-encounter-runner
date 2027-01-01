import { useMutation, useQuery } from '@tanstack/react-query';
import { createFileRoute, getRouteApi } from '@tanstack/react-router';
import * as Obj from '@ts-fns/stdlib/object';
import * as Set from '@ts-fns/stdlib/set';
import { PencilIcon, PlusIcon } from 'lucide-react';
import { useId, useState } from 'react';
import type { FC } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

import {
  mutateSetEncounterActive,
  mutateSetEncounterName,
  queryEncounter,
  useApplyTransform,
} from '../../../api/encounters';
import { AddCombatantDialog } from '../../../components/encounter/AddCombatantDialog';
import { ApplyEffectDialog } from '../../../components/encounter/ApplyEffectDialog';
import { CombatantDetailDrawer } from '../../../components/encounter/CombatantDetailDrawer';
import { InitiativeTracker } from '../../../components/encounter/InitiativeTracker';
import { RecordEventToolbar } from '../../../components/encounter/RecordEventToolbar';
import { ReminderPanel } from '../../../components/encounter/ReminderPanel';
import { RouterLink } from '../../../components/RouterLink';
import { queryClient } from '../../../queryClient';
import { fetchQueryOrNotFound } from '../../../utils/fetchQueryOrNotFound';

const routeApi = getRouteApi('/dashboard/encounters/$encounterId');

const EncounterPage: FC = () => {
  const { encounterId } = routeApi.useParams();
  const encounterNameInputId = useId();
  const { data, isError, isLoading } = useQuery(queryEncounter(encounterId));
  const setNameMutation = useMutation({
    ...mutateSetEncounterName,
    mutationKey: ['encounter', encounterId, 'set-name'],
  });
  const setActiveMutation = useMutation({
    ...mutateSetEncounterActive,
    mutationKey: ['encounter', encounterId, 'set-active'],
  });
  const [renameDraft, setRenameDraft] = useState<null | string>(null);
  const renameOpen = renameDraft !== null;
  const [selectedCombatantId, setSelectedCombatantId] = useState<null | string>(null);
  const [addCombatantOpen, setAddCombatantOpen] = useState(false);
  const [applyEffectForCombatantId, setApplyEffectForCombatantId] = useState<null | string>(null);
  const applyTransform = useApplyTransform(encounterId);

  const handleAdvanceTurn = () => {
    applyTransform.mutate({
      input: { buildId: () => crypto.randomUUID(), now: new Date().toISOString() },
      type: 'advanceTurn',
    });
  };

  const handleAdvanceRound = () => {
    applyTransform.mutate({
      input: { buildId: () => crypto.randomUUID(), now: new Date().toISOString() },
      type: 'advanceRound',
    });
  };

  const handleRecordEvent = (
    event: Parameters<typeof applyTransform.mutate>[0]['input'] extends infer T
      ? T extends { event: infer E }
        ? E
        : never
      : never,
  ) => {
    applyTransform.mutate({
      input: { buildId: () => crypto.randomUUID(), event, now: new Date().toISOString() },
      type: 'recordEvent',
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-12" />
        <Skeleton className="h-60" />
      </div>
    );
  }

  if (isError || data == null) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Encounter not found.</AlertDescription>
      </Alert>
    );
  }

  const handleRenameOpen = () => {
    setRenameDraft(data.name);
  };

  const handleRenameClose = () => {
    setRenameDraft(null);
  };

  const handleRenameConfirm = () => {
    if (renameDraft == null) {
      return;
    }
    const next = renameDraft.trim();

    if (next === '' || next === data.name) {
      setRenameDraft(null);
      return;
    }

    setNameMutation.mutate({ encounterId, name: next });
    setRenameDraft(null);
  };

  const handleToggleActive = () => {
    setActiveMutation.mutate({ active: !data.active, encounterId });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <RouterLink className="text-sm" to="/dashboard/encounters">
          Back to encounters
        </RouterLink>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-heading text-3xl font-semibold">{data.name}</h2>
          <Button aria-label="Rename encounter" onClick={handleRenameOpen} size="icon-sm" variant="ghost">
            <PencilIcon />
          </Button>
          <Badge
            render={<button aria-label={data.active ? 'Deactivate encounter' : 'Activate encounter'} type="button" />}
            onClick={handleToggleActive}
            variant={data.active ? 'success' : 'secondary'}
          >
            {data.active ? 'Active' : 'Inactive'}
          </Badge>
          <span className="ml-auto text-sm text-muted-foreground">
            Round {String(data.state.round)} · Turn {String(data.state.turnIndex + 1)} of{' '}
            {String(data.state.initiativeOrder.length)}
          </span>
        </div>
      </div>

      <div>
        <Button
          onClick={() => {
            setAddCombatantOpen(true);
          }}
          variant="outline"
        >
          <PlusIcon data-icon="inline-start" />
          Add combatant
        </Button>
      </div>

      <InitiativeTracker
        isAdvancing={applyTransform.isPending}
        onAdvanceTurn={handleAdvanceTurn}
        onSelectCombatant={setSelectedCombatantId}
        selectedCombatantId={selectedCombatantId}
        state={data.state}
      />

      <RecordEventToolbar onAdvanceRound={handleAdvanceRound} onRecordEvent={handleRecordEvent} state={data.state} />

      <ReminderPanel
        onDismissReminder={reminderId => {
          applyTransform.mutate({ input: { reminderId }, type: 'dismissReminder' });
        }}
        state={data.state}
      />

      <AddCombatantDialog
        buildId={() => crypto.randomUUID()}
        existingCombatantIds={Set.from(Obj.keys(data.state.combatants))}
        onClose={() => {
          setAddCombatantOpen(false);
        }}
        onConfirm={combatant => {
          applyTransform.mutate({ input: { combatant }, type: 'addCombatant' });
          setAddCombatantOpen(false);
        }}
        open={addCombatantOpen}
      />

      <ApplyEffectDialog
        buildId={() => crypto.randomUUID()}
        combatantName={
          applyEffectForCombatantId == null ? '' : (data.state.combatants[applyEffectForCombatantId]?.name ?? '')
        }
        onClose={() => {
          setApplyEffectForCombatantId(null);
        }}
        onConfirm={effect => {
          if (applyEffectForCombatantId == null) return;
          applyTransform.mutate({
            input: { combatantId: applyEffectForCombatantId, effect },
            type: 'applyEffect',
          });
          setApplyEffectForCombatantId(null);
        }}
        open={applyEffectForCombatantId !== null}
      />

      <CombatantDetailDrawer
        combatant={selectedCombatantId == null ? null : (data.state.combatants[selectedCombatantId] ?? null)}
        onAdjustHp={(combatantId, delta) => {
          applyTransform.mutate({ input: { combatantId, delta }, type: 'adjustHp' });
        }}
        onApplyEffect={combatantId => {
          setApplyEffectForCombatantId(combatantId);
        }}
        onClose={() => {
          setSelectedCombatantId(null);
        }}
        onMarkReactionUsed={(combatantId, used) => {
          applyTransform.mutate({ input: { combatantId, used }, type: 'markReactionUsed' });
        }}
        onRemoveCombatant={combatantId => {
          applyTransform.mutate({ input: { combatantId }, type: 'removeCombatant' });
        }}
        onRemoveEffect={(combatantId, effectId) => {
          applyTransform.mutate({ input: { combatantId, effectId }, type: 'removeEffect' });
        }}
        onSetInitiative={(combatantId, initiative) => {
          applyTransform.mutate({ input: { combatantId, initiative }, type: 'setInitiative' });
        }}
      />

      <Dialog
        onOpenChange={nextOpen => {
          if (!nextOpen) {
            handleRenameClose();
          }
        }}
        open={renameOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Encounter</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor={encounterNameInputId}>Encounter name</FieldLabel>
            <Input
              id={encounterNameInputId}
              onChange={event => {
                setRenameDraft(event.target.value);
              }}
              value={renameDraft ?? ''}
            />
          </Field>
          <DialogFooter>
            <Button onClick={handleRenameClose} variant="outline">
              Cancel
            </Button>
            <Button onClick={handleRenameConfirm}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export const Route = createFileRoute('/dashboard/encounters/$encounterId')({
  component: EncounterPage,
  loader: async ({ params }) => {
    await fetchQueryOrNotFound(queryClient, queryEncounter(params.encounterId));
  },
});
