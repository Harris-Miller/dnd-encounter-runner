import { Schema } from 'effect';

export const STANDARD_CONDITION_IDS = [
  'blinded',
  'charmed',
  'concentrating',
  'deafened',
  'exhaustion',
  'frightened',
  'grappled',
  'incapacitated',
  'invisible',
  'paralyzed',
  'petrified',
  'poisoned',
  'prone',
  'restrained',
  'stunned',
  'unconscious',
] as const;

export const StandardCondition = Schema.Literals(STANDARD_CONDITION_IDS);
export type StandardCondition = typeof StandardCondition.Type;

export const TRIGGER_EVENT_TYPES = [
  'START_OF_TURN',
  'END_OF_TURN',
  'START_OF_ROUND',
  'END_OF_ROUND',
  'ON_ATTACK',
  'ON_HIT',
  'ON_CRIT',
  'ON_MISS',
  'ON_DAMAGE',
  'ON_SPELL_CAST',
  'ON_REACTION_USED',
] as const;

export const TriggerEvent = Schema.Literals(TRIGGER_EVENT_TYPES);
export type TriggerEvent = typeof TriggerEvent.Type;

export const TickOn = Schema.Literals([
  'start_of_owner_turn',
  'end_of_owner_turn',
  'start_of_round',
  'end_of_round',
  'manual',
]);
export type TickOn = typeof TickOn.Type;

export const EffectSource = Schema.Literals(['item', 'spell', 'manual', 'concentration', 'condition']);
export type EffectSource = typeof EffectSource.Type;

const NonNegativeInt = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));

/**
 * Arrays stay mutable so decoded state still fits the generated Supabase `Json` RPC params.
 * Switch to readonly arrays once the RPC boundary encodes through these schemas.
 */
const MutableArray = <S extends Schema.Top>(item: S) => Schema.mutable(Schema.Array(item));

export const EffectDescriptor = Schema.Union([
  Schema.Struct({ damageType: Schema.String, kind: Schema.Literal('damage_resistance') }),
  Schema.Struct({ damageType: Schema.String, kind: Schema.Literal('damage_immunity') }),
  Schema.Struct({ damageType: Schema.String, kind: Schema.Literal('damage_vulnerability') }),
  Schema.Struct({ kind: Schema.Literal('crit_damage_immunity') }),
  Schema.Struct({ conditionId: StandardCondition, kind: Schema.Literal('condition') }),
  Schema.Struct({ kind: Schema.Literal('concentration'), spellName: Schema.String }),
  Schema.Struct({
    kind: Schema.Literal('reaction_available'),
    promptMessage: Schema.String,
    reactionName: Schema.String,
    triggerEvents: MutableArray(TriggerEvent),
  }),
  Schema.Struct({ descriptor: Schema.String, kind: Schema.Literal('custom') }),
]);
export type EffectDescriptor = typeof EffectDescriptor.Type;

export const EffectExpiry = Schema.Union([
  Schema.Struct({ kind: Schema.Literal('never') }),
  Schema.Struct({ kind: Schema.Literal('end_of_combat') }),
  Schema.Struct({ kind: Schema.Literal('after_rounds'), rounds: NonNegativeInt }),
]);
export type EffectExpiry = typeof EffectExpiry.Type;

export const ActiveEffect = Schema.Struct({
  description: Schema.String,
  expiresAt: EffectExpiry,
  id: Schema.String,
  name: Schema.String,
  notifyOn: MutableArray(TriggerEvent),
  provides: MutableArray(EffectDescriptor),
  refId: Schema.NullOr(Schema.String),
  remainingRounds: Schema.NullOr(Schema.Int),
  source: Schema.String,
  sourceType: EffectSource,
  tickOn: TickOn,
});
export type ActiveEffect = typeof ActiveEffect.Type;

export const ActionEconomy = Schema.Struct({
  actionUsed: Schema.Boolean,
  bonusActionUsed: Schema.Boolean,
  reactionUsed: Schema.Boolean,
});
export type ActionEconomy = typeof ActionEconomy.Type;

export const DEFAULT_ACTION_ECONOMY: ActionEconomy = {
  actionUsed: false,
  bonusActionUsed: false,
  reactionUsed: false,
};

export const CombatantType = Schema.Literals(['character', 'monster']);
export type CombatantType = typeof CombatantType.Type;

export const EquippedItem = Schema.Struct({
  description: Schema.NullOr(Schema.String),
  id: Schema.String,
  name: Schema.String,
  refId: Schema.NullOr(Schema.String),
});
export type EquippedItem = typeof EquippedItem.Type;

export const KnownSpell = Schema.Struct({
  description: Schema.NullOr(Schema.String),
  id: Schema.String,
  isConcentration: Schema.Boolean,
  level: NonNegativeInt,
  name: Schema.String,
  refId: Schema.NullOr(Schema.String),
});
export type KnownSpell = typeof KnownSpell.Type;

export const Combatant = Schema.Struct({
  actionEconomy: ActionEconomy,
  armorClass: Schema.Int,
  currentHp: Schema.Int,
  damageImmunities: MutableArray(Schema.String),
  damageResistances: MutableArray(Schema.String),
  damageVulnerabilities: MutableArray(Schema.String),
  effects: MutableArray(ActiveEffect),
  equippedItems: MutableArray(EquippedItem),
  id: Schema.String,
  initiative: Schema.NullOr(Schema.Int),
  knownSpells: MutableArray(KnownSpell),
  maxHp: Schema.Int,
  name: Schema.String,
  refId: Schema.NullOr(Schema.String),
  tempHp: Schema.Int,
  type: CombatantType,
});
export type Combatant = typeof Combatant.Type;

export const ReminderKind = Schema.Literals([
  'concentration_save',
  'damage_resistance',
  'damage_immunity',
  'damage_vulnerability',
  'crit_damage_immunity',
  'reaction_prompt',
  'condition_tick',
  'effect_expired',
  'info',
]);
export type ReminderKind = typeof ReminderKind.Type;

export const Reminder = Schema.Struct({
  combatantId: Schema.NullOr(Schema.String),
  dismissed: Schema.Boolean,
  effectId: Schema.NullOr(Schema.String),
  eventId: Schema.NullOr(Schema.String),
  id: Schema.String,
  kind: ReminderKind,
  message: Schema.String,
  ts: Schema.String,
});
export type Reminder = typeof Reminder.Type;

export const DamageType = Schema.String;
export type DamageType = typeof DamageType.Type;

const baseEventFields = {
  id: Schema.String,
  ts: Schema.String,
};

const AttackPayload = Schema.Struct({ attackerCombatantId: Schema.String, targetCombatantId: Schema.String });

export const EncounterEvent = Schema.Union([
  Schema.Struct({
    ...baseEventFields,
    combatantId: Schema.String,
    payload: Schema.optional(Schema.Struct({ previousRound: Schema.Int, previousTurnIndex: Schema.Int })),
    type: Schema.Literal('START_OF_TURN'),
  }),
  Schema.Struct({
    ...baseEventFields,
    combatantId: Schema.String,
    type: Schema.Literal('END_OF_TURN'),
  }),
  Schema.Struct({
    ...baseEventFields,
    payload: Schema.Struct({ round: Schema.Int }),
    type: Schema.Literal('START_OF_ROUND'),
  }),
  Schema.Struct({
    ...baseEventFields,
    payload: Schema.Struct({ round: Schema.Int }),
    type: Schema.Literal('END_OF_ROUND'),
  }),
  Schema.Struct({ ...baseEventFields, payload: AttackPayload, type: Schema.Literal('ON_ATTACK') }),
  Schema.Struct({ ...baseEventFields, payload: AttackPayload, type: Schema.Literal('ON_HIT') }),
  Schema.Struct({ ...baseEventFields, payload: AttackPayload, type: Schema.Literal('ON_CRIT') }),
  Schema.Struct({ ...baseEventFields, payload: AttackPayload, type: Schema.Literal('ON_MISS') }),
  Schema.Struct({
    ...baseEventFields,
    payload: Schema.Struct({
      amount: NonNegativeInt,
      damageType: DamageType,
      sourceCombatantId: Schema.NullOr(Schema.String),
      targetCombatantId: Schema.String,
    }),
    type: Schema.Literal('ON_DAMAGE'),
  }),
  Schema.Struct({
    ...baseEventFields,
    payload: Schema.Struct({
      casterCombatantId: Schema.String,
      isConcentration: Schema.Boolean,
      spellName: Schema.String,
      targetCombatantIds: MutableArray(Schema.String),
    }),
    type: Schema.Literal('ON_SPELL_CAST'),
  }),
  Schema.Struct({
    ...baseEventFields,
    payload: Schema.Struct({ combatantId: Schema.String, reactionName: Schema.String }),
    type: Schema.Literal('ON_REACTION_USED'),
  }),
]);
export type EncounterEvent = typeof EncounterEvent.Type;

export type EventOfType<T extends TriggerEvent> = Extract<EncounterEvent, { type: T }>;

export const EncounterState = Schema.Struct({
  combatants: Schema.Record(Schema.String, Combatant),
  events: MutableArray(EncounterEvent),
  initiativeOrder: MutableArray(Schema.String),
  reminders: MutableArray(Reminder),
  round: NonNegativeInt,
  turnIndex: NonNegativeInt,
});
export type EncounterState = typeof EncounterState.Type;

/** Decodes a persisted `encounters.state` JSONB value, throwing a `SchemaError` that lists every invalid path. */
export const decodeEncounterState = Schema.decodeUnknownSync(EncounterState, { errors: 'all' });
