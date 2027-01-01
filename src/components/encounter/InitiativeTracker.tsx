import * as Arr from '@ts-fns/stdlib/array';
import * as Func from '@ts-fns/stdlib/function';
import { SkipForwardIcon } from 'lucide-react';
import type { FC } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import type { Combatant, EncounterState } from '../../types/encounterState';
import { CombatantCard } from './CombatantCard';

export interface InitiativeTrackerProps {
  isAdvancing?: boolean;
  onAdvanceTurn: () => void;
  onSelectCombatant?: (combatantId: string) => void;
  selectedCombatantId?: null | string;
  state: EncounterState;
}

export const InitiativeTracker: FC<InitiativeTrackerProps> = ({
  isAdvancing,
  onAdvanceTurn,
  onSelectCombatant,
  selectedCombatantId,
  state,
}) => {
  const ordered = Func.pipe(
    state.initiativeOrder,
    Arr.map(id => state.combatants[id]),
    Arr.filter((combatant): combatant is Combatant => combatant != null),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Initiative</CardTitle>
        <CardDescription>Round {String(state.round)}</CardDescription>
        <CardAction>
          <Button disabled={isAdvancing === true || Arr.isEmpty(ordered)} onClick={onAdvanceTurn} size="sm">
            <SkipForwardIcon data-icon="inline-start" />
            Next turn
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {Arr.isEmpty(ordered) ? (
          <p className="text-sm text-muted-foreground">
            No combatants yet. Add players and monsters to start tracking initiative.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {Arr.map(ordered, (combatant, index) => (
              <CombatantCard
                combatant={combatant}
                isCurrentTurn={index === state.turnIndex}
                key={combatant.id}
                onSelect={onSelectCombatant}
                selected={combatant.id === selectedCombatantId}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
