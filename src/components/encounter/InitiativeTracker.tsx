import SkipNextIcon from '@mui/icons-material/SkipNext';
import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import * as Arr from '@ts-fns/stdlib/array';
import * as Func from '@ts-fns/stdlib/function';
import type { FC } from 'react';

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
    <Card variant="outlined">
      <CardContent>
        <Box sx={{ alignItems: 'center', display: 'flex', gap: 2, mb: 2 }}>
          <Typography variant="h6">Initiative</Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Typography sx={{ color: 'text.secondary' }} variant="body2">
            Round {String(state.round)}
          </Typography>
          <Button
            disabled={isAdvancing === true || Arr.isEmpty(ordered)}
            onClick={onAdvanceTurn}
            size="small"
            startIcon={<SkipNextIcon />}
            variant="contained"
          >
            Next turn
          </Button>
        </Box>
        {Arr.isEmpty(ordered) ? (
          <Typography sx={{ color: 'text.secondary' }} variant="body2">
            No combatants yet. Add players and monsters to start tracking initiative.
          </Typography>
        ) : (
          <Stack spacing={1}>
            {Arr.map(ordered, (combatant, index) => (
              <CombatantCard
                combatant={combatant}
                isCurrentTurn={index === state.turnIndex}
                key={combatant.id}
                onSelect={onSelectCombatant}
                selected={combatant.id === selectedCombatantId}
              />
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};
