import { useQuery } from '@tanstack/react-query';
import * as Arr from '@ts-fns/stdlib/array';
import { useId, useMemo, useState } from 'react';
import type { FC } from 'react';
import { match } from 'ts-pattern';

import { Button } from '@/components/ui/button';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { queryCharactersList } from '../../api/characters';
import { queryMonster, queryMonstersSearch } from '../../api/monsters';
import type { MonsterSummary } from '../../api/monsters';
import type { Combatant, CombatantType } from '../../types/encounterState';
import { DEFAULT_ACTION_ECONOMY } from '../../types/encounterState';

type Mode = 'character-roster' | 'custom' | 'monster-index';

const COMBATANT_TYPE_ITEMS: { label: string; value: CombatantType }[] = [
  { label: 'Character (Player)', value: 'character' },
  { label: 'Monster', value: 'monster' },
];

const parseIntOrNull = (raw: string): null | number => {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
};

const parseIntOrZero = (raw: string): number => parseIntOrNull(raw) ?? 0;

export interface AddCombatantDialogProps {
  buildId: () => string;
  existingCombatantIds: Set<string>;
  onClose: () => void;
  onConfirm: (combatant: Combatant) => void;
  open: boolean;
}

export const AddCombatantDialog: FC<AddCombatantDialogProps> = ({
  buildId,
  existingCombatantIds,
  onClose,
  onConfirm,
  open,
}) => {
  const fieldId = useId();
  const [mode, setMode] = useState<Mode>('character-roster');
  const [combatantType, setCombatantType] = useState<CombatantType>('character');
  const [name, setName] = useState('');
  const [armorClass, setArmorClass] = useState('10');
  const [maxHp, setMaxHp] = useState('10');
  const [initiative, setInitiative] = useState('');
  const [selectedCharacterId, setSelectedCharacterId] = useState<null | string>(null);
  const [monsterSearch, setMonsterSearch] = useState('');
  const [selectedMonster, setSelectedMonster] = useState<MonsterSummary | null>(null);
  const selectedMonsterId = selectedMonster?.id ?? null;
  const [refId, setRefId] = useState<null | string>(null);

  const charactersQuery = useQuery({ ...queryCharactersList, enabled: open });
  const monstersQuery = useQuery({ ...queryMonstersSearch(monsterSearch), enabled: open && mode === 'monster-index' });
  const monsterDetailQuery = useQuery({
    ...queryMonster(selectedMonsterId ?? ''),
    enabled: open && selectedMonsterId !== null,
  });

  const characters = charactersQuery.data ?? [];
  const monsters: MonsterSummary[] = monstersQuery.data ?? [];

  const handleModeChange = (nextModeValue: unknown) => {
    const nextMode = match(nextModeValue)
      .returnType<Mode>()
      .with('character-roster', 'custom', 'monster-index', value => value)
      .otherwise(() => {
        throw new Error(`Unexpected add combatant mode: ${String(nextModeValue)}`);
      });

    setMode(nextMode);
    setSelectedCharacterId(null);
    setSelectedMonster(null);
    setRefId(null);
    if (nextMode === 'monster-index') {
      setCombatantType('monster');
    } else {
      setCombatantType('character');
    }
  };

  const handleCharacterSelect = (characterId: string) => {
    const found = Arr.find(characters, candidate => candidate.id === characterId);
    if (found instanceof Error) return;
    const character = found;
    setSelectedCharacterId(character.id);
    setName(character.name);
    setArmorClass(String(character.armorClass));
    setMaxHp(String(character.maxHitPoints));
    setRefId(character.id);
    setCombatantType('character');
  };

  const handleMonsterSelect = (monster: MonsterSummary | null) => {
    if (monster == null) {
      setSelectedMonster(null);
      setRefId(null);
      return;
    }

    setSelectedMonster(monster);
    setName(monster.name);
    setArmorClass(String(monster.armorClass));
    setMaxHp(String(monster.hitPoints));
    setRefId(monster.id);
    setCombatantType('monster');
  };

  const handleClose = () => {
    onClose();
  };

  const trimmedName = name.trim();
  const parsedAc = parseIntOrNull(armorClass);
  const parsedMaxHp = parseIntOrNull(maxHp);
  const parsedInitiative = parseIntOrNull(initiative);

  const detail = monsterDetailQuery.data;

  const baselineDamageMods = useMemo(() => {
    if (combatantType !== 'monster' || detail == null) {
      return { immunities: [] as string[], resistances: [] as string[], vulnerabilities: [] as string[] };
    }

    return {
      immunities: detail.immunities,
      resistances: detail.resistances,
      vulnerabilities: detail.vulnerabilities == null ? [] : [detail.vulnerabilities],
    };
  }, [combatantType, detail]);

  const canConfirm = trimmedName !== '' && parsedAc != null && parsedAc >= 0 && parsedMaxHp != null && parsedMaxHp > 0;

  const handleConfirm = () => {
    if (parsedAc == null || parsedMaxHp == null) return;
    if (trimmedName === '' || parsedAc < 0 || parsedMaxHp <= 0) return;

    let candidateId = refId ?? buildId();
    while (existingCombatantIds.has(candidateId)) {
      candidateId = buildId();
    }

    const combatant: Combatant = {
      actionEconomy: { ...DEFAULT_ACTION_ECONOMY },
      armorClass: parsedAc,
      currentHp: parsedMaxHp,
      damageImmunities: baselineDamageMods.immunities,
      damageResistances: baselineDamageMods.resistances,
      damageVulnerabilities: baselineDamageMods.vulnerabilities,
      effects: [],
      equippedItems: [],
      id: candidateId,
      initiative: parsedInitiative,
      knownSpells: [],
      maxHp: parsedMaxHp,
      name: trimmedName,
      refId,
      tempHp: 0,
      type: combatantType,
    };

    onConfirm(combatant);
    setName('');
    setArmorClass('10');
    setMaxHp('10');
    setInitiative('');
    setSelectedCharacterId(null);
    setSelectedMonster(null);
    setRefId(null);
    setMonsterSearch('');
    setMode('character-roster');
    setCombatantType('character');
  };

  const characterItems = Arr.map(characters, character => ({
    label: `${character.name} · AC ${String(character.armorClass)} · ${String(character.maxHitPoints)} HP`,
    value: character.id,
  }));

  return (
    <Dialog
      onOpenChange={nextOpen => {
        if (!nextOpen) {
          handleClose();
        }
      }}
      open={open}
    >
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Add combatant</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <Tabs onValueChange={handleModeChange} value={mode}>
            <TabsList>
              <TabsTrigger value="character-roster">From roster</TabsTrigger>
              <TabsTrigger value="monster-index">From monster index</TabsTrigger>
              <TabsTrigger value="custom">Custom</TabsTrigger>
            </TabsList>
          </Tabs>

          {mode === 'character-roster' && (
            <Field>
              <FieldLabel htmlFor={`${fieldId}-character`}>Character</FieldLabel>
              <Select
                disabled={characters.length === 0}
                items={characterItems}
                onValueChange={characterId => {
                  if (characterId != null) {
                    handleCharacterSelect(characterId);
                  }
                }}
                value={selectedCharacterId}
              >
                <SelectTrigger className="w-full" id={`${fieldId}-character`}>
                  <SelectValue placeholder={characters.length === 0 ? 'No saved characters' : 'Select a character'} />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {Arr.map(characterItems, item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          )}

          {mode === 'monster-index' && (
            <Field>
              <FieldLabel htmlFor={`${fieldId}-monster`}>Monster</FieldLabel>
              <Combobox
                filter={null}
                isItemEqualToValue={(item: MonsterSummary, value: MonsterSummary) => item.id === value.id}
                items={monsters}
                itemToStringLabel={(monster: MonsterSummary) => monster.name}
                onInputValueChange={nextSearch => {
                  setMonsterSearch(nextSearch);
                }}
                onValueChange={handleMonsterSelect}
                value={selectedMonster}
              >
                <ComboboxInput id={`${fieldId}-monster`} placeholder="Search monsters" showClear />
                <ComboboxContent>
                  <ComboboxEmpty>{monstersQuery.isFetching ? 'Searching…' : 'No monsters found.'}</ComboboxEmpty>
                  <ComboboxList>
                    {(monster: MonsterSummary) => (
                      <ComboboxItem key={monster.id} value={monster}>
                        {monster.name}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </Field>
          )}

          <Field>
            <FieldLabel htmlFor={`${fieldId}-name`}>Name</FieldLabel>
            <Input
              id={`${fieldId}-name`}
              onChange={event => {
                setName(event.target.value);
              }}
              value={name}
            />
          </Field>

          <div className="grid grid-cols-3 gap-4">
            <Field>
              <FieldLabel htmlFor={`${fieldId}-armor-class`}>AC</FieldLabel>
              <Input
                id={`${fieldId}-armor-class`}
                onChange={event => {
                  setArmorClass(event.target.value);
                }}
                type="number"
                value={armorClass}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${fieldId}-max-hp`}>Max HP</FieldLabel>
              <Input
                id={`${fieldId}-max-hp`}
                onChange={event => {
                  setMaxHp(event.target.value);
                }}
                type="number"
                value={maxHp}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${fieldId}-initiative`}>Initiative</FieldLabel>
              <Input
                id={`${fieldId}-initiative`}
                onChange={event => {
                  setInitiative(event.target.value);
                }}
                type="number"
                value={initiative}
              />
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor={`${fieldId}-type`}>Type</FieldLabel>
            <Select
              items={COMBATANT_TYPE_ITEMS}
              onValueChange={nextType => {
                if (nextType != null) {
                  setCombatantType(nextType);
                }
              }}
              value={combatantType}
            >
              <SelectTrigger className="w-full" id={`${fieldId}-type`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {Arr.map(COMBATANT_TYPE_ITEMS, item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
        <DialogFooter>
          <Button onClick={handleClose} variant="outline">
            Cancel
          </Button>
          <Button
            disabled={
              !canConfirm || (mode === 'monster-index' && monsterDetailQuery.isFetching) || parseIntOrZero(maxHp) <= 0
            }
            onClick={handleConfirm}
          >
            Add
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
