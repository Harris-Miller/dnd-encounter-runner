# Encounter state is one JSONB document per Encounter

An Encounter's whole combat state lives in one `encounters.state` JSONB column, validated on read by the `EncounterState` Effect `Schema` in `src/types/encounterState.ts` (see ADR-0008). That state covers Combatants, Initiative Order, Round and Turn, Event Log and Reminders. We chose one document because a Turn advance touches many parts of the state at once. Stored as a single value, the client can compute it, write it and read it back in one step, with no joins and no multi-table transactions.

## Considered Options

- **Client-only Zustand store.** This was the original design (Feb 2026): localStorage persistence was added in f037005 and removed in 99146fb. PR #3 replaced the store with server-synced state.

## Consequences

- Postgres can't enforce integrity inside the document. Combatant references to Characters and Monsters (`refId`) are plain strings with no foreign keys (see ADR-0005).
- Any change to the document's shape needs a compatible `Schema` or a data migration. Existing rows are decoded with the current schema on every read.
