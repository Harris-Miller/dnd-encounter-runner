# Effect for schemas and matching, native JS for the rest

The `effect` library (Effect-TS) provides the domain schemas and the pattern matching. `Schema` defines the encounter types in `src/types/encounterState.ts`, decodes persisted JSONB through `decodeEncounterState` and decodes `unknown` UI values with `Schema.decodeUnknownSync`. `Match` handles discriminated unions such as `Transform`, the RPC dispatch and Encounter Events. Everyday array, object and string work uses native ES2023 methods, and Effect modules step in only where native has no clean equivalent (`Order`, `Record.remove`, `Array.chunksOf`, `Random.shuffle`). We chose one library so a later pass can wrap Supabase and TanStack Query in Effect and get typed, exhaustive error handling in the UI, without a second schema or matching vocabulary.

## Considered Options

- **Zod, ts-pattern and `@ts-fns/stdlib`.** These were the previous stack. Zod and ts-pattern were replaced one-for-one. `@ts-fns/stdlib` returned `Error` values from lookups and short-circuited its `pipe` on them; native methods with `?? null` or a descriptive throw replaced it. Its `Str.concat` was never implemented and crashed the Record Event card.
- **Effect `Array`/`String`/`Record` modules for all collection work.** Rejected because native methods already cover most of it, and `Option` adds nothing over `T | undefined` under strict TypeScript.
- **`effect/<Module>` subpath imports.** Rejected in favour of root named imports, which oxlint enforces. `Array`, `String` and `Record` are aliased (`Arr`, `Str`, `Rec`) because Effect's modules lack globals such as `Array.from` and `String.fromCharCode`.
- **Effect `Optic` for reducer updates.** Rejected for a native `replaceCombatant` helper, because every call site already fetches the Combatant through `requireCombatant` to get a descriptive error.

## Consequences

- Schema arrays are wrapped with `Schema.mutable` because the generated Supabase `Json` type rejects `ReadonlyArray` RPC params. They can become readonly once the RPC boundary encodes through the schemas.
- Supabase calls, TanStack Query options and thrown-error behaviour are unchanged for now. Decoding still throws, with a `SchemaError` that lists every invalid path.
- Effect language-service diagnostics run inside `pnpm run typecheck`, but only because the `prepare` script patches `tsc` with `effect-tsgo patch`. A fresh `pnpm install` applies the patch.
- The domain term **Effect** (something attached to a Combatant) shares its name with the library. Domain types keep their `ActiveEffect`/`Effect*` names so they never collide with the library's `Effect` import.
