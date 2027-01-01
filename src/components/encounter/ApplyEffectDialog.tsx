import { useQuery } from '@tanstack/react-query';
import * as Arr from '@ts-fns/stdlib/array';
import * as Func from '@ts-fns/stdlib/function';
import * as Obj from '@ts-fns/stdlib/object';
import * as Str from '@ts-fns/stdlib/string';
import { useId, useMemo, useState } from 'react';
import type { FC } from 'react';
import { match } from 'ts-pattern';

import { Button } from '@/components/ui/button';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/components/ui/combobox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

import { queryMagicItemsSearch } from '../../api/magicItems';
import type { MagicItemSummary } from '../../api/magicItems';
import { querySpellsSearch } from '../../api/spells';
import type { SpellSummary } from '../../api/spells';
import { getAllConditions, STANDARD_CONDITIONS } from '../../data/conditions';
import type {
  ActiveEffect,
  EffectDescriptor,
  EffectExpiry,
  EffectSource,
  StandardCondition,
  TickOn,
  TriggerEvent,
} from '../../types/encounterState';
import { STANDARD_CONDITION_IDS, TRIGGER_EVENT_TYPES } from '../../types/encounterState';
import { OptionSelect } from '../OptionSelect';
import type { SelectOption } from '../OptionSelect';

type Source = 'condition' | 'custom' | 'item' | 'spell';

type DescriptorKind = EffectDescriptor['kind'];

const DESCRIPTOR_KIND_LABELS: Record<DescriptorKind, string> = {
  concentration: 'Concentration',
  condition: 'Standard condition',
  crit_damage_immunity: 'Crit damage immunity',
  custom: 'Custom descriptor',
  damage_immunity: 'Damage immunity',
  damage_resistance: 'Damage resistance',
  damage_vulnerability: 'Damage vulnerability',
  reaction_available: 'Reaction available',
};

const COMMON_DAMAGE_TYPES = [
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

const TICK_ON_OPTIONS: { label: string; value: TickOn }[] = [
  { label: 'Manual', value: 'manual' },
  { label: 'Start of owner turn', value: 'start_of_owner_turn' },
  { label: 'End of owner turn', value: 'end_of_owner_turn' },
  { label: 'Start of round', value: 'start_of_round' },
  { label: 'End of round', value: 'end_of_round' },
];

const DAMAGE_TYPE_OPTIONS: SelectOption[] = Arr.map(COMMON_DAMAGE_TYPES, damageType => ({
  label: damageType,
  value: damageType,
}));

const DESCRIPTOR_KIND_OPTIONS: SelectOption[] = Func.pipe(
  DESCRIPTOR_KIND_LABELS,
  Obj.entries,
  Arr.map(([value, label]: [string, string]): SelectOption => ({ label, value })),
);

const EXPIRY_KIND_OPTIONS: { label: string; value: EffectExpiry['kind'] }[] = [
  { label: 'Never', value: 'never' },
  { label: 'End of combat', value: 'end_of_combat' },
  { label: 'After N rounds', value: 'after_rounds' },
];

const sourceToSourceType = (source: Source): EffectSource =>
  source === 'item' ? 'item' : source === 'spell' ? 'spell' : source === 'condition' ? 'condition' : 'manual';

interface DescriptorFormState {
  conditionId: StandardCondition;
  customDescriptor: string;
  damageType: string;
  kind: DescriptorKind;
  reactionName: string;
  reactionPrompt: string;
  reactionTriggers: TriggerEvent[];
  spellName: string;
}

const initialDescriptorState = (): DescriptorFormState => ({
  conditionId: 'poisoned',
  customDescriptor: '',
  damageType: 'fire',
  kind: 'condition',
  reactionName: '',
  reactionPrompt: '',
  reactionTriggers: ['ON_SPELL_CAST'],
  spellName: '',
});

const buildDescriptor = (form: DescriptorFormState): EffectDescriptor | null => {
  switch (form.kind) {
    case 'concentration': {
      if (form.spellName.trim() === '') return null;
      return { kind: 'concentration', spellName: form.spellName.trim() };
    }
    case 'condition':
      return { conditionId: form.conditionId, kind: 'condition' };
    case 'crit_damage_immunity':
      return { kind: 'crit_damage_immunity' };
    case 'custom': {
      if (form.customDescriptor.trim() === '') return null;
      return { descriptor: form.customDescriptor.trim(), kind: 'custom' };
    }
    case 'damage_immunity':
    case 'damage_resistance':
    case 'damage_vulnerability': {
      if (form.damageType.trim() === '') return null;
      return { damageType: Func.pipe(form.damageType, Str.trim, Str.toLowerCase), kind: form.kind };
    }
    case 'reaction_available': {
      if (form.reactionName.trim() === '' || form.reactionTriggers.length === 0) return null;
      return {
        kind: 'reaction_available',
        promptMessage:
          form.reactionPrompt.trim() === '' ? `Use ${form.reactionName.trim()}` : form.reactionPrompt.trim(),
        reactionName: form.reactionName.trim(),
        triggerEvents: form.reactionTriggers,
      };
    }
    default:
      return null;
  }
};

export interface ApplyEffectDialogProps {
  buildId: () => string;
  combatantName: string;
  onClose: () => void;
  onConfirm: (effect: ActiveEffect) => void;
  open: boolean;
}

export const ApplyEffectDialog: FC<ApplyEffectDialogProps> = ({ buildId, combatantName, onClose, onConfirm, open }) => {
  const fieldId = useId();
  const triggersAnchor = useComboboxAnchor();
  const [source, setSource] = useState<Source>('condition');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [refId, setRefId] = useState<null | string>(null);
  const [tickOn, setTickOn] = useState<TickOn>('manual');
  const [expiryKind, setExpiryKind] = useState<EffectExpiry['kind']>('end_of_combat');
  const [expiryRounds, setExpiryRounds] = useState('10');
  const [descriptorForm, setDescriptorForm] = useState<DescriptorFormState>(initialDescriptorState);
  const [conditionId, setConditionId] = useState<StandardCondition>('poisoned');
  const [itemSearch, setItemSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<MagicItemSummary | null>(null);
  const [spellSearch, setSpellSearch] = useState('');
  const [selectedSpell, setSelectedSpell] = useState<null | SpellSummary>(null);

  const itemsQuery = useQuery({ ...queryMagicItemsSearch(itemSearch), enabled: open && source === 'item' });
  const spellsQuery = useQuery({ ...querySpellsSearch(spellSearch), enabled: open && source === 'spell' });
  const items = itemsQuery.data ?? [];
  const spells = spellsQuery.data ?? [];
  const conditions = useMemo(() => getAllConditions(), []);
  const conditionOptions = useMemo<SelectOption[]>(
    () => Arr.map(conditions, condition => ({ label: condition.name, value: condition.id })),
    [conditions],
  );

  const resetForm = () => {
    setSource('condition');
    setName('');
    setDescription('');
    setRefId(null);
    setTickOn('manual');
    setExpiryKind('end_of_combat');
    setExpiryRounds('10');
    setDescriptorForm(initialDescriptorState());
    setConditionId('poisoned');
    setItemSearch('');
    setSelectedItem(null);
    setSpellSearch('');
    setSelectedSpell(null);
  };

  const handleSourceChange = (nextSourceValue: unknown) => {
    const nextSource = match(nextSourceValue)
      .returnType<Source>()
      .with('condition', 'custom', 'item', 'spell', value => value)
      .otherwise(() => {
        throw new Error(`Unexpected effect source: ${String(nextSourceValue)}`);
      });

    setSource(nextSource);
    setRefId(null);
    setSelectedItem(null);
    setSelectedSpell(null);

    switch (nextSource) {
      case 'condition': {
        const def = STANDARD_CONDITIONS[conditionId];
        setName(def.name);
        setDescription(def.description);
        setTickOn(def.defaultTickOn);
        setDescriptorForm(current => ({ ...current, conditionId, kind: 'condition' }));
        break;
      }
      case 'custom':
        setName('');
        setDescription('');
        setDescriptorForm(current => ({ ...current, kind: 'custom' }));
        break;
      case 'item':
        setName('');
        setDescription('');
        setDescriptorForm(current => ({ ...current, kind: 'damage_resistance' }));
        break;
      case 'spell':
        setName('');
        setDescription('');
        setDescriptorForm(current => ({ ...current, kind: 'damage_resistance' }));
        break;
    }
  };

  const handleConditionSelect = (next: StandardCondition) => {
    setConditionId(next);
    const def = STANDARD_CONDITIONS[next];
    setName(def.name);
    setDescription(def.description);
    setTickOn(def.defaultTickOn);
    setDescriptorForm(current => ({ ...current, conditionId: next, kind: 'condition' }));
  };

  const handleItemSelect = (item: MagicItemSummary | null) => {
    setSelectedItem(item);
    if (item == null) {
      setRefId(null);
      return;
    }
    setName(item.name);
    setRefId(item.id);
  };

  const handleSpellSelect = (spell: null | SpellSummary) => {
    setSelectedSpell(spell);
    if (spell == null) {
      setRefId(null);
      return;
    }
    setName(spell.name);
    setRefId(spell.id);
    if (spell.isConcentration) {
      setDescriptorForm(current => ({ ...current, kind: 'concentration', spellName: spell.name }));
    }
  };

  const descriptor = buildDescriptor(descriptorForm);
  const trimmedName = name.trim();

  const expiry: EffectExpiry = useMemo(() => {
    if (expiryKind === 'never') return { kind: 'never' };
    if (expiryKind === 'end_of_combat') return { kind: 'end_of_combat' };
    const rounds = Math.max(0, Math.trunc(Number(expiryRounds) || 0));
    return { kind: 'after_rounds', rounds };
  }, [expiryKind, expiryRounds]);

  const remainingRounds: null | number = expiry.kind === 'after_rounds' ? expiry.rounds : null;

  const notifyOn: TriggerEvent[] = useMemo(() => {
    if (descriptorForm.kind === 'condition') {
      return STANDARD_CONDITIONS[descriptorForm.conditionId].defaultNotifyOn;
    }
    if (descriptorForm.kind === 'reaction_available') {
      return descriptorForm.reactionTriggers;
    }
    return [];
  }, [descriptorForm]);

  const canConfirm = trimmedName !== '' && descriptor !== null;

  const handleConfirm = () => {
    if (trimmedName === '' || descriptor === null) return;

    const effect: ActiveEffect = {
      description: description.trim() === '' ? trimmedName : description.trim(),
      expiresAt: expiry,
      id: buildId(),
      name: trimmedName,
      notifyOn,
      provides: [descriptor],
      refId,
      remainingRounds,
      source:
        source === 'custom'
          ? trimmedName
          : source === 'condition'
            ? STANDARD_CONDITIONS[conditionId].name
            : trimmedName,
      sourceType: sourceToSourceType(source),
      tickOn,
    };

    onConfirm(effect);
    resetForm();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog
      onOpenChange={nextOpen => {
        if (!nextOpen) {
          handleClose();
        }
      }}
      open={open}
    >
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto" size="lg">
        <DialogHeader>
          <DialogTitle>Apply effect to {combatantName}</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <Tabs onValueChange={handleSourceChange} value={source}>
            <TabsList className="w-full">
              <TabsTrigger value="condition">Condition</TabsTrigger>
              <TabsTrigger value="item">Item</TabsTrigger>
              <TabsTrigger value="spell">Spell</TabsTrigger>
              <TabsTrigger value="custom">Custom</TabsTrigger>
            </TabsList>
          </Tabs>

          {source === 'condition' && (
            <Field>
              <FieldLabel htmlFor={`${fieldId}-source-condition`}>Standard condition</FieldLabel>
              <OptionSelect
                id={`${fieldId}-source-condition`}
                onValueChange={next => {
                  if (Arr.includes(STANDARD_CONDITION_IDS, next as StandardCondition)) {
                    handleConditionSelect(next as StandardCondition);
                  }
                }}
                options={conditionOptions}
                value={conditionId}
              />
            </Field>
          )}

          {source === 'item' && (
            <Field>
              <FieldLabel htmlFor={`${fieldId}-item`}>Magic item</FieldLabel>
              <Combobox
                filter={null}
                isItemEqualToValue={(item: MagicItemSummary, value: MagicItemSummary) => item.id === value.id}
                items={items}
                itemToStringLabel={(item: MagicItemSummary) => item.name}
                onInputValueChange={nextSearch => {
                  setItemSearch(nextSearch);
                }}
                onValueChange={handleItemSelect}
                value={selectedItem}
              >
                <ComboboxInput id={`${fieldId}-item`} placeholder="Search magic items" showClear />
                <ComboboxContent>
                  <ComboboxEmpty>{itemsQuery.isFetching ? 'Searching…' : 'No magic items found.'}</ComboboxEmpty>
                  <ComboboxList>
                    {(item: MagicItemSummary) => (
                      <ComboboxItem key={item.id} value={item}>
                        {item.name}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </Field>
          )}

          {source === 'spell' && (
            <Field>
              <FieldLabel htmlFor={`${fieldId}-spell`}>Spell</FieldLabel>
              <Combobox
                filter={null}
                isItemEqualToValue={(spell: SpellSummary, value: SpellSummary) => spell.id === value.id}
                items={spells}
                itemToStringLabel={(spell: SpellSummary) => spell.name}
                onInputValueChange={nextSearch => {
                  setSpellSearch(nextSearch);
                }}
                onValueChange={handleSpellSelect}
                value={selectedSpell}
              >
                <ComboboxInput id={`${fieldId}-spell`} placeholder="Search spells" showClear />
                <ComboboxContent>
                  <ComboboxEmpty>{spellsQuery.isFetching ? 'Searching…' : 'No spells found.'}</ComboboxEmpty>
                  <ComboboxList>
                    {(spell: SpellSummary) => (
                      <ComboboxItem key={spell.id} value={spell}>
                        {spell.name}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </Field>
          )}

          <Field>
            <FieldLabel htmlFor={`${fieldId}-name`}>Effect name</FieldLabel>
            <Input
              id={`${fieldId}-name`}
              onChange={event => {
                setName(event.target.value);
              }}
              value={name}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor={`${fieldId}-description`}>Description</FieldLabel>
            <Textarea
              id={`${fieldId}-description`}
              onChange={event => {
                setDescription(event.target.value);
              }}
              rows={2}
              value={description}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor={`${fieldId}-kind`}>Effect type</FieldLabel>
            <OptionSelect
              id={`${fieldId}-kind`}
              onValueChange={next => {
                setDescriptorForm(current => ({ ...current, kind: next as DescriptorKind }));
              }}
              options={DESCRIPTOR_KIND_OPTIONS}
              value={descriptorForm.kind}
            />
          </Field>

          {(descriptorForm.kind === 'damage_resistance' ||
            descriptorForm.kind === 'damage_immunity' ||
            descriptorForm.kind === 'damage_vulnerability') && (
            <Field>
              <FieldLabel htmlFor={`${fieldId}-damage-type`}>Damage type</FieldLabel>
              <OptionSelect
                id={`${fieldId}-damage-type`}
                onValueChange={damageType => {
                  setDescriptorForm(current => ({ ...current, damageType }));
                }}
                options={DAMAGE_TYPE_OPTIONS}
                value={descriptorForm.damageType}
              />
            </Field>
          )}

          {descriptorForm.kind === 'condition' && (
            <Field>
              <FieldLabel htmlFor={`${fieldId}-descriptor-condition`}>Standard condition</FieldLabel>
              <OptionSelect
                id={`${fieldId}-descriptor-condition`}
                onValueChange={next => {
                  setDescriptorForm(current => ({ ...current, conditionId: next as StandardCondition }));
                }}
                options={conditionOptions}
                value={descriptorForm.conditionId}
              />
            </Field>
          )}

          {descriptorForm.kind === 'concentration' && (
            <Field>
              <FieldLabel htmlFor={`${fieldId}-concentration-spell`}>Concentrated spell</FieldLabel>
              <Input
                id={`${fieldId}-concentration-spell`}
                onChange={event => {
                  setDescriptorForm(current => ({ ...current, spellName: event.target.value }));
                }}
                value={descriptorForm.spellName}
              />
            </Field>
          )}

          {descriptorForm.kind === 'reaction_available' && (
            <>
              <Field>
                <FieldLabel htmlFor={`${fieldId}-reaction-name`}>Reaction name</FieldLabel>
                <Input
                  id={`${fieldId}-reaction-name`}
                  onChange={event => {
                    setDescriptorForm(current => ({ ...current, reactionName: event.target.value }));
                  }}
                  value={descriptorForm.reactionName}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={`${fieldId}-reaction-prompt`}>Prompt to DM</FieldLabel>
                <Input
                  id={`${fieldId}-reaction-prompt`}
                  onChange={event => {
                    setDescriptorForm(current => ({ ...current, reactionPrompt: event.target.value }));
                  }}
                  value={descriptorForm.reactionPrompt}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={`${fieldId}-reaction-triggers`}>Triggers on</FieldLabel>
                <Combobox
                  items={[...TRIGGER_EVENT_TYPES]}
                  multiple
                  onValueChange={(reactionTriggers: TriggerEvent[]) => {
                    setDescriptorForm(current => ({ ...current, reactionTriggers }));
                  }}
                  value={descriptorForm.reactionTriggers}
                >
                  <ComboboxChips ref={triggersAnchor}>
                    <ComboboxValue>
                      {(reactionTriggers: TriggerEvent[]) => (
                        <>
                          {Arr.map(reactionTriggers, trigger => (
                            <ComboboxChip key={trigger}>{trigger}</ComboboxChip>
                          ))}
                          <ComboboxChipsInput id={`${fieldId}-reaction-triggers`} />
                        </>
                      )}
                    </ComboboxValue>
                  </ComboboxChips>
                  <ComboboxContent anchor={triggersAnchor}>
                    <ComboboxEmpty>No triggers found.</ComboboxEmpty>
                    <ComboboxList>
                      {(trigger: TriggerEvent) => (
                        <ComboboxItem key={trigger} value={trigger}>
                          {trigger}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </Field>
            </>
          )}

          {descriptorForm.kind === 'custom' && (
            <Field>
              <FieldLabel htmlFor={`${fieldId}-custom-descriptor`}>Custom descriptor</FieldLabel>
              <Input
                id={`${fieldId}-custom-descriptor`}
                onChange={event => {
                  setDescriptorForm(current => ({ ...current, customDescriptor: event.target.value }));
                }}
                value={descriptorForm.customDescriptor}
              />
            </Field>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor={`${fieldId}-expiry`}>Expires</FieldLabel>
              <OptionSelect
                id={`${fieldId}-expiry`}
                onValueChange={next => {
                  setExpiryKind(next as EffectExpiry['kind']);
                }}
                options={EXPIRY_KIND_OPTIONS}
                value={expiryKind}
              />
            </Field>
            {expiryKind === 'after_rounds' && (
              <Field>
                <FieldLabel htmlFor={`${fieldId}-expiry-rounds`}>Rounds</FieldLabel>
                <Input
                  id={`${fieldId}-expiry-rounds`}
                  onChange={event => {
                    setExpiryRounds(event.target.value);
                  }}
                  type="number"
                  value={expiryRounds}
                />
              </Field>
            )}
          </div>

          <Field>
            <FieldLabel htmlFor={`${fieldId}-tick-on`}>Tick on</FieldLabel>
            <OptionSelect
              id={`${fieldId}-tick-on`}
              onValueChange={next => {
                setTickOn(next as TickOn);
              }}
              options={TICK_ON_OPTIONS}
              value={tickOn}
            />
          </Field>

          <Field orientation="horizontal">
            <Switch checked={notifyOn.length > 0} disabled id={`${fieldId}-notify`} />
            <FieldLabel className="font-normal text-muted-foreground" htmlFor={`${fieldId}-notify`}>
              Will notify the DM on: {Arr.isEmpty(notifyOn) ? 'no automatic triggers' : Arr.join(notifyOn, ', ')}
            </FieldLabel>
          </Field>
        </FieldGroup>
        <DialogFooter>
          <Button onClick={handleClose} variant="outline">
            Cancel
          </Button>
          <Button disabled={!canConfirm} onClick={handleConfirm}>
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
