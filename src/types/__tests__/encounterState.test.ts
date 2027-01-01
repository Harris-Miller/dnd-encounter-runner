import { describe, expect, it } from 'vitest';

import { buildCombatant, buildEffect, buildState } from '../../services/__tests__/fixtures';
import { decodeEncounterState } from '../encounterState';

describe('decodeEncounterState', () => {
  it('decodes a valid state unchanged', () => {
    const blessed = buildEffect({ id: 'e1', name: 'Bless', provides: [{ descriptor: 'bless', kind: 'custom' }] });
    const state = buildState([
      buildCombatant({ effects: [blessed], id: 'a', name: 'Aria' }),
      buildCombatant({ id: 'b', initiative: null, name: 'Borin' }),
    ]);

    expect(decodeEncounterState(state)).toEqual(state);
  });

  it('throws one error naming every invalid path', () => {
    const state = buildState([buildCombatant({ id: 'a', name: 'Aria' })]);
    const corruptState = {
      ...state,
      combatants: { a: { ...state.combatants.a, type: 'dragon' } },
      round: -1,
    };

    expect(() => decodeEncounterState(corruptState)).toThrow(/at \["combatants"\]\["a"\]\["type"\]/);
    expect(() => decodeEncounterState(corruptState)).toThrow(/at \["round"\]/);
  });
});
