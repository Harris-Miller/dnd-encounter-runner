import * as Arr from '@ts-fns/stdlib/array';
import * as Func from '@ts-fns/stdlib/function';
import * as Num from '@ts-fns/stdlib/number';
import * as Obj from '@ts-fns/stdlib/object';
import { match } from 'ts-pattern';

import type {
  ActiveEffect,
  Combatant,
  EncounterEvent,
  EncounterState,
  EventOfType,
  Reminder,
} from '../types/encounterState';
import { DEFAULT_ACTION_ECONOMY } from '../types/encounterState';

import { generateReminders } from './reminderEngine';
import type { ReminderFactories } from './reminderEngine';

const sortInitiativeOrder = (combatants: Record<string, Combatant>): string[] =>
  Func.pipe(
    Obj.keys(combatants),
    Arr.sort((leftId, rightId) => {
      const leftInitiative = combatants[leftId]?.initiative ?? Number.NEGATIVE_INFINITY;
      const rightInitiative = combatants[rightId]?.initiative ?? Number.NEGATIVE_INFINITY;
      return Num.compare(leftInitiative, rightInitiative);
    }),
  );

const requireCombatant = (state: EncounterState, combatantId: string): Combatant => {
  const combatant = state.combatants[combatantId];

  if (combatant == null) {
    throw new Error(`Combatant "${combatantId}" not found in encounter`);
  }

  return combatant;
};

const updateCombatant = (
  state: EncounterState,
  combatantId: string,
  update: (combatant: Combatant) => Combatant,
): EncounterState => {
  requireCombatant(state, combatantId);

  return {
    ...state,
    combatants: Obj.upsert(state.combatants, combatantId, existing => {
      if (existing == null) {
        throw new Error(`Combatant "${combatantId}" not found in encounter`);
      }

      return update(existing);
    }),
  };
};

export interface AddCombatantInput {
  combatant: Combatant;
}

export const addCombatant = (state: EncounterState, { combatant }: AddCombatantInput): EncounterState => {
  if (state.combatants[combatant.id] != null) {
    throw new Error(`Combatant "${combatant.id}" already exists in encounter`);
  }

  const nextCombatants = { ...state.combatants, [combatant.id]: combatant };
  const nextOrder = sortInitiativeOrder(nextCombatants);

  return { ...state, combatants: nextCombatants, initiativeOrder: nextOrder };
};

export interface RemoveCombatantInput {
  combatantId: string;
}

export const removeCombatant = (state: EncounterState, { combatantId }: RemoveCombatantInput): EncounterState => {
  if (state.combatants[combatantId] == null) {
    throw new Error(`Combatant "${combatantId}" not found in encounter`);
  }

  const nextCombatants = Obj.omit(state.combatants, [combatantId]);
  const nextOrder = Arr.filter(state.initiativeOrder, id => id !== combatantId);
  const clampedTurnIndex = Math.min(state.turnIndex, Math.max(0, Arr.length(nextOrder) - 1));

  return { ...state, combatants: nextCombatants, initiativeOrder: nextOrder, turnIndex: clampedTurnIndex };
};

export interface AdjustHpInput {
  combatantId: string;
  delta: number;
}

export const adjustHp = (state: EncounterState, { combatantId, delta }: AdjustHpInput): EncounterState => {
  const combatant = requireCombatant(state, combatantId);
  const nextHp = Math.max(0, Math.min(combatant.maxHp, combatant.currentHp + delta));

  return updateCombatant(state, combatantId, current => ({ ...current, currentHp: nextHp }));
};

export interface SetInitiativeInput {
  combatantId: string;
  initiative: number;
}

export const setInitiative = (
  state: EncounterState,
  { combatantId, initiative }: SetInitiativeInput,
): EncounterState => {
  const withInitiative = updateCombatant(state, combatantId, current => ({ ...current, initiative }));

  return { ...withInitiative, initiativeOrder: sortInitiativeOrder(withInitiative.combatants) };
};

export interface MarkReactionUsedInput {
  combatantId: string;
  used: boolean;
}

export const markReactionUsed = (state: EncounterState, { combatantId, used }: MarkReactionUsedInput): EncounterState =>
  updateCombatant(state, combatantId, current => ({
    ...current,
    actionEconomy: { ...current.actionEconomy, reactionUsed: used },
  }));

export interface ResetActionEconomyInput {
  combatantId: string;
}

export const resetActionEconomy = (state: EncounterState, { combatantId }: ResetActionEconomyInput): EncounterState =>
  updateCombatant(state, combatantId, current => ({
    ...current,
    actionEconomy: { ...DEFAULT_ACTION_ECONOMY },
  }));

export interface ApplyEffectInput {
  combatantId: string;
  effect: ActiveEffect;
}

export const applyEffect = (state: EncounterState, { combatantId, effect }: ApplyEffectInput): EncounterState =>
  updateCombatant(state, combatantId, current => ({
    ...current,
    effects: Arr.push(current.effects, effect),
  }));

export interface RemoveEffectInput {
  combatantId: string;
  effectId: string;
}

export const removeEffect = (state: EncounterState, { combatantId, effectId }: RemoveEffectInput): EncounterState =>
  updateCombatant(state, combatantId, current => ({
    ...current,
    effects: Arr.filter(current.effects, effect => effect.id !== effectId),
  }));

export interface DismissReminderInput {
  reminderId: string;
}

export const dismissReminder = (state: EncounterState, { reminderId }: DismissReminderInput): EncounterState => {
  const indexOfReminder = Arr.findIndex(state.reminders, reminder => reminder.id === reminderId);

  if (indexOfReminder instanceof Error) {
    return state;
  }

  const updatedReminders = Arr.update(state.reminders, indexOfReminder, existing => ({ ...existing, dismissed: true }));

  if (updatedReminders instanceof RangeError) {
    return state;
  }

  return { ...state, reminders: updatedReminders };
};

/**
 * Tick effect durations for a specific scope. Decrements `remainingRounds` for
 * matching effects on the targeted combatant(s) and removes any whose duration
 * has elapsed. Returns the next state and the list of effects that expired so
 * the engine can emit `effect_expired` reminders.
 */
export interface TickEffectsResult {
  expired: { combatant: Combatant; effect: ActiveEffect }[];
  state: EncounterState;
}

export const tickEffects = (
  state: EncounterState,
  tickOn: ActiveEffect['tickOn'],
  combatantIds: string[],
): TickEffectsResult => {
  const expired: { combatant: Combatant; effect: ActiveEffect }[] = [];

  const nextCombatants: Record<string, Combatant> = { ...state.combatants };

  Arr.forEach(combatantIds, combatantId => {
    const combatant = nextCombatants[combatantId];

    if (combatant == null) {
      return;
    }

    const tickedEffects: ActiveEffect[] = [];

    Arr.forEach(combatant.effects, effect => {
      if (effect.tickOn !== tickOn || effect.remainingRounds == null) {
        tickedEffects.push(effect);
        return;
      }

      const nextRemaining = effect.remainingRounds - 1;

      if (nextRemaining <= 0) {
        expired.push({ combatant, effect });
        return;
      }

      tickedEffects.push({ ...effect, remainingRounds: nextRemaining });
    });

    nextCombatants[combatantId] = { ...combatant, effects: tickedEffects };
  });

  return { expired, state: { ...state, combatants: nextCombatants } };
};

const appendEvent = (state: EncounterState, event: EncounterEvent): EncounterState => ({
  ...state,
  events: Arr.push(state.events, event),
});

const appendReminders = (state: EncounterState, reminders: Reminder[]): EncounterState => {
  if (Arr.isEmpty(reminders)) {
    return state;
  }

  return { ...state, reminders: Arr.concat(state.reminders, reminders) };
};

const buildExpiryReminders = (
  expired: { combatant: Combatant; effect: ActiveEffect }[],
  now: string,
  buildId: () => string,
): Reminder[] =>
  Arr.map(expired, ({ combatant, effect }) => ({
    combatantId: combatant.id,
    dismissed: false,
    effectId: effect.id,
    eventId: null,
    id: buildId(),
    kind: 'effect_expired' as const,
    message: `${effect.name} on ${combatant.name} has ended.`,
    ts: now,
  }));

export type IdAndTimeFactories = ReminderFactories;

export interface RecordEventInput extends IdAndTimeFactories {
  event: EncounterEvent;
}

/**
 * Records a player-recorded event, appends it to the audit log, and runs the
 * reminder engine to surface any DM prompts that result.
 */
export const recordEvent = (state: EncounterState, input: RecordEventInput): EncounterState => {
  const { event, ...factories } = input;
  const withEvent = appendEvent(state, event);
  const newReminders = generateReminders(withEvent, event, factories);

  return appendReminders(withEvent, newReminders);
};

const turnEventForCombatant = (
  type: 'END_OF_TURN' | 'START_OF_TURN',
  combatantId: string,
  factories: IdAndTimeFactories,
  payload?: EventOfType<'START_OF_TURN'>['payload'],
): EncounterEvent =>
  type === 'START_OF_TURN'
    ? {
        combatantId,
        id: factories.buildId(),
        payload,
        ts: factories.now,
        type: 'START_OF_TURN',
      }
    : {
        combatantId,
        id: factories.buildId(),
        ts: factories.now,
        type: 'END_OF_TURN',
      };

const roundEvent = (
  type: 'END_OF_ROUND' | 'START_OF_ROUND',
  round: number,
  factories: IdAndTimeFactories,
): EncounterEvent => ({
  id: factories.buildId(),
  payload: { round },
  ts: factories.now,
  type,
});

const applyTurnLifecycle = (
  state: EncounterState,
  combatantId: string,
  tickOn: 'end_of_owner_turn' | 'start_of_owner_turn',
  triggerType: 'END_OF_TURN' | 'START_OF_TURN',
  factories: IdAndTimeFactories,
): EncounterState => {
  const tickResult = tickEffects(state, tickOn, [combatantId]);
  const event = turnEventForCombatant(triggerType, combatantId, factories);
  const withEvent = appendEvent(tickResult.state, event);
  const eventReminders = generateReminders(withEvent, event, factories);
  const expiryReminders = buildExpiryReminders(tickResult.expired, factories.now, factories.buildId);

  return appendReminders(withEvent, Arr.concat(eventReminders, expiryReminders));
};

const applyRoundLifecycle = (
  state: EncounterState,
  tickOn: 'end_of_round' | 'start_of_round',
  triggerType: 'END_OF_ROUND' | 'START_OF_ROUND',
  round: number,
  factories: IdAndTimeFactories,
): EncounterState => {
  const tickResult = tickEffects(state, tickOn, Obj.keys(state.combatants));
  const event = roundEvent(triggerType, round, factories);
  const withEvent = appendEvent(tickResult.state, event);
  const eventReminders = generateReminders(withEvent, event, factories);
  const expiryReminders = buildExpiryReminders(tickResult.expired, factories.now, factories.buildId);

  return appendReminders(withEvent, Arr.concat(eventReminders, expiryReminders));
};

const resetActionEconomyFor = (state: EncounterState, combatantId: string): EncounterState => {
  if (state.combatants[combatantId] == null) {
    return state;
  }

  return resetActionEconomy(state, { combatantId });
};

export type AdvanceTurnInput = IdAndTimeFactories;

/**
 * Advances to the next combatant in initiative order. When the cursor wraps
 * past the last combatant, advances the round counter and runs round
 * lifecycle hooks. Runs end-of-turn hooks on the leaving combatant and
 * start-of-turn hooks on the arriving combatant.
 */
export const advanceTurn = (state: EncounterState, factories: AdvanceTurnInput): EncounterState => {
  if (Arr.isEmpty(state.initiativeOrder)) {
    return state;
  }

  const leavingCombatantId = state.initiativeOrder[state.turnIndex];
  let nextState = state;

  if (leavingCombatantId != null) {
    nextState = applyTurnLifecycle(nextState, leavingCombatantId, 'end_of_owner_turn', 'END_OF_TURN', factories);
  }

  const wrappedToNextRound = state.turnIndex + 1 >= Arr.length(state.initiativeOrder);
  let nextTurnIndex = state.turnIndex + 1;
  let nextRound = state.round;

  if (wrappedToNextRound) {
    nextState = applyRoundLifecycle(nextState, 'end_of_round', 'END_OF_ROUND', state.round, factories);
    nextRound = state.round + 1;
    nextTurnIndex = 0;
    nextState = applyRoundLifecycle(nextState, 'start_of_round', 'START_OF_ROUND', nextRound, factories);
  }

  nextState = { ...nextState, round: nextRound, turnIndex: nextTurnIndex };

  const arrivingCombatantId = nextState.initiativeOrder[nextTurnIndex];

  if (arrivingCombatantId != null) {
    nextState = resetActionEconomyFor(nextState, arrivingCombatantId);
    nextState = applyTurnLifecycle(nextState, arrivingCombatantId, 'start_of_owner_turn', 'START_OF_TURN', factories);
  }

  return nextState;
};

export type AdvanceRoundInput = IdAndTimeFactories;

/**
 * Forces the round to advance regardless of turn position. Used by DMs to
 * skip ahead. Resets all action economies and runs round lifecycle hooks.
 */
export const advanceRound = (state: EncounterState, factories: AdvanceRoundInput): EncounterState => {
  let nextState = applyRoundLifecycle(state, 'end_of_round', 'END_OF_ROUND', state.round, factories);

  nextState = { ...nextState, round: state.round + 1, turnIndex: 0 };
  nextState = applyRoundLifecycle(nextState, 'start_of_round', 'START_OF_ROUND', nextState.round, factories);

  Arr.forEach(Obj.keys(nextState.combatants), combatantId => {
    nextState = resetActionEconomyFor(nextState, combatantId);
  });

  return nextState;
};

export type Transform =
  | { input: AddCombatantInput; type: 'addCombatant' }
  | { input: AdjustHpInput; type: 'adjustHp' }
  | { input: AdvanceRoundInput; type: 'advanceRound' }
  | { input: AdvanceTurnInput; type: 'advanceTurn' }
  | { input: ApplyEffectInput; type: 'applyEffect' }
  | { input: DismissReminderInput; type: 'dismissReminder' }
  | { input: MarkReactionUsedInput; type: 'markReactionUsed' }
  | { input: RecordEventInput; type: 'recordEvent' }
  | { input: RemoveCombatantInput; type: 'removeCombatant' }
  | { input: RemoveEffectInput; type: 'removeEffect' }
  | { input: ResetActionEconomyInput; type: 'resetActionEconomy' }
  | { input: SetInitiativeInput; type: 'setInitiative' };

/**
 * Dispatches one of the named transforms. Used by the API mutation layer
 * to compute the optimistic next state given an externally-described
 * transform descriptor.
 */
export const applyTransform = (state: EncounterState, transform: Transform): EncounterState =>
  match(transform)
    .with({ type: 'addCombatant' }, ({ input }) => addCombatant(state, input))
    .with({ type: 'removeCombatant' }, ({ input }) => removeCombatant(state, input))
    .with({ type: 'adjustHp' }, ({ input }) => adjustHp(state, input))
    .with({ type: 'setInitiative' }, ({ input }) => setInitiative(state, input))
    .with({ type: 'markReactionUsed' }, ({ input }) => markReactionUsed(state, input))
    .with({ type: 'resetActionEconomy' }, ({ input }) => resetActionEconomy(state, input))
    .with({ type: 'applyEffect' }, ({ input }) => applyEffect(state, input))
    .with({ type: 'removeEffect' }, ({ input }) => removeEffect(state, input))
    .with({ type: 'dismissReminder' }, ({ input }) => dismissReminder(state, input))
    .with({ type: 'recordEvent' }, ({ input }) => recordEvent(state, input))
    .with({ type: 'advanceTurn' }, ({ input }) => advanceTurn(state, input))
    .with({ type: 'advanceRound' }, ({ input }) => advanceRound(state, input))
    .exhaustive();
