# Drizzle owns schema and migrations only; runtime access goes through supabase-js

Drizzle defines the schema in `db/schema/` and generates and runs migrations (`db:generate`, `db:migrate`). Seeding uses `drizzle-seed`. The app never queries through Drizzle. Runtime data access in `src/api/` uses `supabase-js`, typed by `supabase gen types` (`src/types/database.gen.ts`). Queries have to run in the browser under the signed-in User's JWT so that RLS applies (ADR-0003), and Drizzle's query layer needs a direct Postgres connection.

## Consequences

- Drizzle relations are deliberately left out. They were added in 61f33c5 and removed in 01c5e40 because only Drizzle's query API uses them. Don't add them back.
- Each schema change runs through two generators, in order: `db:migrate`, then `db:gen-types`.
- RPCs, policies, triggers and `SECURITY DEFINER` helpers are hand-written SQL migrations inside `drizzle/`, next to the generated ones.
