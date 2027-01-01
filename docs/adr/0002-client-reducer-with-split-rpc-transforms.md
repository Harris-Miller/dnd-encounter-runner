# The client reducer computes transforms; only single-path transforms are recomputed in SQL

Every change to Encounter state is a named `Transform`, applied by the pure reducer in `src/services/encounterReducer.ts`. `useApplyTransform` runs the reducer optimistically, dispatches a Supabase RPC, and then replaces the cached state with the one the server returns. Transforms split into two groups by how many paths in the state document they touch:

- **Single-path transforms** (`adjustHp`, `markReactionUsed`, `applyEffect`, `removeEffect`, `setInitiative`, `removeCombatant`, `dismissReminder`). Each has its own SQL function that recomputes the change with `jsonb_set` on one path. When writes to different paths arrive at the same time, both land. `rpcParity.test.ts` checks that each SQL function matches the TS reducer.
- **Multi-path transforms** (`advanceTurn`, `advanceRound`, `recordEvent`, `resetActionEconomy`, and the new Initiative Order in `addCombatant`). These need the Reminder engine and Effect Duration logic, which we did not want to maintain twice, in TS and in PL/pgSQL. The client sends the state it computed, and the SQL function writes it as is.

## Consequences

- The server doesn't check multi-path writes. Any client that passes RLS, meaning the DM, can write an arbitrary `state`. We accept this because the only writer is the Encounter's own DM.
- Multi-path writes are last-write-wins over the whole document. An `advanceTurn` built from an old snapshot overwrites any single-path change that landed in between. This is fine with one DM at one screen, and it would have to change if Encounters ever get several writers.
- `rpcParity.test.ts` covers the single-path group plus `addCombatant`. `advanceTurn`, `advanceRound`, `recordEvent` and `resetActionEconomy` have nothing to check, because the server never computes them.
- Adding a transform means touching the reducer, the `Transform` union, an RPC migration and `rpcParity.test.ts`.
