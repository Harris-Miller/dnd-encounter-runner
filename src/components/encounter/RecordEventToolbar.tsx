import * as Arr from '@ts-fns/stdlib/array';
import * as Obj from '@ts-fns/stdlib/object';
import * as Str from '@ts-fns/stdlib/string';
import { useId, useMemo, useState } from 'react';
import type { FC } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

import type { Combatant, EncounterEvent, EncounterState, TriggerEvent } from '../../types/encounterState';
import { OptionSelect } from '../OptionSelect';
import type { SelectOption } from '../OptionSelect';

const DAMAGE_TYPES = [
  'acid',
  'bludgeoning',
  'cold',
  'fire',
  'force',
  'lightning',
  'necrotic',
  'piercing',
  'poison',
  'psychic',
  'radiant',
  'slashing',
  'thunder',
];

const ATTACK_EVENT_TYPES: TriggerEvent[] = ['ON_ATTACK', 'ON_HIT', 'ON_MISS', 'ON_CRIT'];

const formatKindLabel = (kind: string): string =>
  Str.concat(Str.at.assert(kind, 0), Str.toLowerCase(Str.slice(kind, 1)));

type DialogKind = 'attack' | 'damage' | 'spell' | null;

interface AttackForm {
  attackerId: string;
  kind: 'ATTACK' | 'CRIT' | 'HIT' | 'MISS';
  targetId: string;
}

interface DamageForm {
  amount: number;
  damageType: string;
  sourceId: string;
  targetId: string;
}

interface SpellForm {
  casterId: string;
  isConcentration: boolean;
  spellName: string;
  targetIds: string[];
}

const buildAttackEvent = (form: AttackForm, factories: { id: string; ts: string }): EncounterEvent => {
  const payload = { attackerCombatantId: form.attackerId, targetCombatantId: form.targetId };

  switch (form.kind) {
    case 'ATTACK':
      return { id: factories.id, payload, ts: factories.ts, type: 'ON_ATTACK' };
    case 'CRIT':
      return { id: factories.id, payload, ts: factories.ts, type: 'ON_CRIT' };
    case 'HIT':
      return { id: factories.id, payload, ts: factories.ts, type: 'ON_HIT' };
    case 'MISS':
      return { id: factories.id, payload, ts: factories.ts, type: 'ON_MISS' };
    default:
      throw new Error(`Unknown attack kind "${String(form.kind)}"`);
  }
};

const buildDamageEvent = (form: DamageForm, factories: { id: string; ts: string }): EncounterEvent => ({
  id: factories.id,
  payload: {
    amount: form.amount,
    damageType: form.damageType,
    sourceCombatantId: form.sourceId === '' ? null : form.sourceId,
    targetCombatantId: form.targetId,
  },
  ts: factories.ts,
  type: 'ON_DAMAGE',
});

const buildSpellEvent = (form: SpellForm, factories: { id: string; ts: string }): EncounterEvent => ({
  id: factories.id,
  payload: {
    casterCombatantId: form.casterId,
    isConcentration: form.isConcentration,
    spellName: form.spellName,
    targetCombatantIds: form.targetIds,
  },
  ts: factories.ts,
  type: 'ON_SPELL_CAST',
});

const DAMAGE_TYPE_OPTIONS: SelectOption[] = Arr.map(DAMAGE_TYPES, damageType => ({
  label: damageType,
  value: damageType,
}));

export interface RecordEventToolbarProps {
  onAdvanceRound: () => void;
  onRecordEvent: (event: EncounterEvent) => void;
  state: EncounterState;
}

export const RecordEventToolbar: FC<RecordEventToolbarProps> = ({ onAdvanceRound, onRecordEvent, state }) => {
  const fieldId = useId();
  const combatants = useMemo<Combatant[]>(() => Obj.values(state.combatants), [state.combatants]);
  const combatantOptions = useMemo<SelectOption[]>(
    () => Arr.map(combatants, combatant => ({ label: combatant.name, value: combatant.id })),
    [combatants],
  );
  const [openDialog, setOpenDialog] = useState<DialogKind>(null);
  const [attackForm, setAttackForm] = useState<AttackForm>({
    attackerId: '',
    kind: 'HIT',
    targetId: '',
  });
  const [damageForm, setDamageForm] = useState<DamageForm>({
    amount: 0,
    damageType: 'slashing',
    sourceId: '',
    targetId: '',
  });
  const [spellForm, setSpellForm] = useState<SpellForm>({
    casterId: '',
    isConcentration: false,
    spellName: '',
    targetIds: [],
  });

  const closeDialog = () => {
    setOpenDialog(null);
  };

  const buildFactories = () => ({ id: crypto.randomUUID(), ts: new Date().toISOString() });

  const handleAttackSubmit = () => {
    if (attackForm.attackerId === '' || attackForm.targetId === '') return;
    onRecordEvent(buildAttackEvent(attackForm, buildFactories()));
    closeDialog();
  };

  const handleDamageSubmit = () => {
    if (damageForm.targetId === '' || damageForm.amount <= 0) return;
    onRecordEvent(buildDamageEvent(damageForm, buildFactories()));
    closeDialog();
  };

  const handleSpellSubmit = () => {
    if (spellForm.casterId === '' || spellForm.spellName.trim() === '') return;
    onRecordEvent(buildSpellEvent({ ...spellForm, spellName: spellForm.spellName.trim() }, buildFactories()));
    closeDialog();
  };

  const handleDialogOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      closeDialog();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Record Event</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {Arr.map(ATTACK_EVENT_TYPES, eventType => {
            const kind = eventType.replace('ON_', '') as AttackForm['kind'];
            const label = formatKindLabel(kind);
            return (
              <Button
                key={eventType}
                onClick={() => {
                  setAttackForm(prev => ({ ...prev, kind }));
                  setOpenDialog('attack');
                }}
                size="sm"
                variant="outline"
              >
                {label}
              </Button>
            );
          })}
          <Button
            onClick={() => {
              setOpenDialog('damage');
            }}
            size="sm"
            variant="outline"
          >
            Damage
          </Button>
          <Button
            onClick={() => {
              setOpenDialog('spell');
            }}
            size="sm"
            variant="outline"
          >
            Spell cast
          </Button>
          <Button className="ml-auto" onClick={onAdvanceRound} size="sm" variant="secondary">
            Advance round
          </Button>
        </div>
      </CardContent>

      <Dialog onOpenChange={handleDialogOpenChange} open={openDialog === 'attack'}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record {formatKindLabel(attackForm.kind)}</DialogTitle>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`${fieldId}-attacker`}>Attacker</FieldLabel>
              <OptionSelect
                id={`${fieldId}-attacker`}
                onValueChange={attackerId => {
                  setAttackForm(prev => ({ ...prev, attackerId }));
                }}
                options={combatantOptions}
                placeholder="Select a combatant"
                value={attackForm.attackerId}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${fieldId}-attack-target`}>Target</FieldLabel>
              <OptionSelect
                id={`${fieldId}-attack-target`}
                onValueChange={targetId => {
                  setAttackForm(prev => ({ ...prev, targetId }));
                }}
                options={combatantOptions}
                placeholder="Select a combatant"
                value={attackForm.targetId}
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button onClick={closeDialog} variant="outline">
              Cancel
            </Button>
            <Button onClick={handleAttackSubmit}>Record</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog onOpenChange={handleDialogOpenChange} open={openDialog === 'damage'}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Damage</DialogTitle>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`${fieldId}-damage-target`}>Target</FieldLabel>
              <OptionSelect
                id={`${fieldId}-damage-target`}
                onValueChange={targetId => {
                  setDamageForm(prev => ({ ...prev, targetId }));
                }}
                options={combatantOptions}
                placeholder="Select a combatant"
                value={damageForm.targetId}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${fieldId}-damage-source`}>Source (optional)</FieldLabel>
              <OptionSelect
                id={`${fieldId}-damage-source`}
                onValueChange={sourceId => {
                  setDamageForm(prev => ({ ...prev, sourceId }));
                }}
                options={[{ label: 'None', value: '' }, ...combatantOptions]}
                value={damageForm.sourceId}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${fieldId}-damage-amount`}>Amount</FieldLabel>
              <Input
                id={`${fieldId}-damage-amount`}
                min={0}
                onChange={event => {
                  setDamageForm(prev => ({ ...prev, amount: Number(event.target.value) || 0 }));
                }}
                type="number"
                value={damageForm.amount}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${fieldId}-damage-type`}>Damage type</FieldLabel>
              <OptionSelect
                id={`${fieldId}-damage-type`}
                onValueChange={damageType => {
                  setDamageForm(prev => ({ ...prev, damageType }));
                }}
                options={DAMAGE_TYPE_OPTIONS}
                value={damageForm.damageType}
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button onClick={closeDialog} variant="outline">
              Cancel
            </Button>
            <Button onClick={handleDamageSubmit}>Record</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog onOpenChange={handleDialogOpenChange} open={openDialog === 'spell'}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Spell Cast</DialogTitle>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`${fieldId}-caster`}>Caster</FieldLabel>
              <OptionSelect
                id={`${fieldId}-caster`}
                onValueChange={casterId => {
                  setSpellForm(prev => ({ ...prev, casterId }));
                }}
                options={combatantOptions}
                placeholder="Select a combatant"
                value={spellForm.casterId}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${fieldId}-spell-name`}>Spell name</FieldLabel>
              <Input
                id={`${fieldId}-spell-name`}
                onChange={event => {
                  setSpellForm(prev => ({ ...prev, spellName: event.target.value }));
                }}
                value={spellForm.spellName}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${fieldId}-spell-targets`}>Targets</FieldLabel>
              <Select
                items={combatantOptions}
                multiple
                onValueChange={targetIds => {
                  setSpellForm(prev => ({ ...prev, targetIds }));
                }}
                value={spellForm.targetIds}
              >
                <SelectTrigger className="w-full" id={`${fieldId}-spell-targets`}>
                  <SelectValue>
                    {(targetIds: string[]) =>
                      Arr.isEmpty(targetIds)
                        ? 'Select targets'
                        : Arr.join(
                            Arr.map(targetIds, targetId => state.combatants[targetId]?.name ?? targetId),
                            ', ',
                          )
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {Arr.map(combatantOptions, option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field orientation="horizontal">
              <Switch
                checked={spellForm.isConcentration}
                id={`${fieldId}-concentration`}
                onCheckedChange={isConcentration => {
                  setSpellForm(prev => ({ ...prev, isConcentration }));
                }}
              />
              <FieldLabel htmlFor={`${fieldId}-concentration`}>
                Concentration (caster will be marked concentrating)
              </FieldLabel>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button onClick={closeDialog} variant="outline">
              Cancel
            </Button>
            <Button onClick={handleSpellSubmit}>Record</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};
