# AGENTS.md

## Rules

- use `pnpm`, not `npm` for relevant CLI commands
- generate `pnpm-lock.yaml` changes through pnpm. After changing dependencies in `package.json`, run `pnpm install` and include the resulting lockfile diff.
- place test files in `__tests__` folders
- respect all rules defined in `oxlint.config.ts` when generating code. There should not be any lint errors or warnings in any code you generate
- format changed files with `pnpm run fmt <paths>`. Before finishing a code change, run `CI=1 pnpm run local-ci` and fix any failures. Type checking and linting must pass with zero errors and zero warnings.
- type all react function components with `FC`
- use React's `PropsWithChildren` utility type for components that accept child components
- give each form control an accessible name. Pair it with a visible `FieldLabel htmlFor` (ids from `useId`). Use `aria-label` for a search or filter input without a visible label.
- use semantic Tailwind tokens (`bg-background`, `text-muted-foreground`, `bg-success`, …) for colors that follow the active theme. Define shared colors as CSS variables in `src/index.css`.
- build UI from shadcn.io components in `src/components/ui/`, added only from the `@shadcnio` registry with `pnpm dlx shadcn@latest add @shadcnio/base/<name> --dry-run` first. Then edit the added files until `pnpm run lint` and `pnpm run fmt` pass. Setup and gotchas: `docs/adr/0007-shadcn-io-components-on-tailwind.md`.
- import `src/components/ui/*` and `cn` through the `@/` alias (`@/components/ui/button`, `@/lib/utils`)
- exclude file extensions when importing typescript files in `src/`; under `db/`, use explicit `.ts` extensions on relative imports so Node can execute those modules natively (see `tsconfig.node.json`)
- take an immutable value approach to all code
- throw descriptive errors instead of silently returning when encountering invalid state or missing data
- define encounter domain types in `src/types/encounterState.ts` as effect `Schema`s and decode persisted JSONB with `decodeEncounterState`. Build arrays with `MutableArray` so decoded state still fits Supabase's `Json` RPC params, until the RPC boundary encodes through the schemas (see `docs/adr/0008-effect-for-schemas-and-matching.md`).
- keep server/async state in TanStack Query: put Supabase access in `src/api/<resource>.ts`, export `queryOptions` / `mutationOptions`, consume via `useQuery` / `useMutation` in routes and components
- apply encounter state changes through pure functions in `src/services/encounterReducer.ts` and the `useApplyTransform` hook (optimistic client reducer, then Supabase RPC, then authoritative server state)
- match discriminated unions (`Transform`, RPC dispatch, Encounter Events) with effect `Match`: `Match.value(x).pipe(Match.discriminatorsExhaustive('<field>')({ … }))`. Narrow `unknown` UI values, such as select values and toggle groups, with `Schema.decodeUnknownSync`.
- use overloads or a discriminated union for mutually exclusive options so TypeScript rejects invalid combinations at the call site.
- use native ES2023 methods for arrays, objects and strings, choosing the non-mutating ones (`toSorted`, `toReversed`, spread). Reach for an `effect` module (`Order`, `Record.remove`, `Array.chunksOf`, `Random.shuffle`, `Schema.is`) only where native has no clean equivalent.
- import effect modules by name from the package root (`import { Match, Schema } from 'effect'`), aliasing `Array as Arr`, `String as Str` and `Record as Rec` because effect's versions shadow the globals
- use descriptive variable names like `nextCombatants`, `optimisticState`, `indexOfCombatant` to indicate transformed state
- place encounter UI in `src/components/encounter/` and file routes under `src/routes/`
- after `pnpm run db:migrate` (schema or RPC SQL), run `pnpm run db:gen-types`; when adding encounter transforms, update the reducer, `Transform` union, RPC migration, and `rpcParity.test.ts`
- use `src/services/__tests__/fixtures.ts` (`buildId`, `FIXED_NOW`, `buildState`) for deterministic reducer/engine tests; RPC parity tests need `DATABASE_URL` in `.env.development` and skip when unset

- NEVER use barrel exports
- NEVER use default exports, unless explicitly told otherwise
- NEVER start with empty arrays and add to them via conditionals
- NEVER silently return early on invalid state - throw descriptive errors instead
- NEVER apply encounter `state` mutations from the UI without `useApplyTransform`
- NEVER manually edit `src/types/database.gen.ts`. run `pnpm run db:gen-types` after `pnpm run db:migrate`
- NEVER manually edit `src/routeTree.gen.ts`. run `pnpm run routes:gen` after updates in `src/routes/`

### Git

- Whenever a `git commit` or `git rebase` is performed, ALWAYS include `--author="harris-ai-agent <harrismillerconsulting+ai_agent@gmail.com>`
- Omit AI attribution trailers and footers from commit messages, PR descriptions, issues, and comments.
- Open agent-created PRs as drafts. Leave review readiness to the user unless they explicitly ask you to mark a PR ready.
- In the PR body, add one `Closes #<number>` line per issue the PR resolves and use `Refs #<number>` for partial work. Put the links in the template's Related issues section, or above the first heading when using the `pr` skill's template.
- When the current branch already contains the PR commits under review, review from the current checkout using `gh pr diff` or a diff against the PR base.

### MCP

- if you are doing supabase work and want to use their MCP server, don't use the cursor plugin `supabase`, use the locally defined `supabase-local` instead

### Effect Schema

- Name each schema in PascalCase with no `Schema` suffix, and give its type the exact same name: `export const Combatant = Schema.Struct({ … })` with `export type Combatant = typeof Combatant.Type`. The value and its type then share one name.

## Agent skills

Treat installed skills under `.agents/skills/` as read-only. Reinstall from upstream when updating a skill and include the resulting `skills-lock.json` change.

### Issue tracker

Issues are tracked in GitHub Issues (`Harris-Miller/dnd-encounter-runner`) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the default label vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Before changing domain behavior or architecture, read the root `GLOSSARY.md` and the relevant decisions in `docs/adr/`. Surface any conflict with an existing ADR. See `docs/agents/domain.md`.
