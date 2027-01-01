# Static SPA on GitHub Pages with Supabase as the only backend

The app is a Vite SPA deployed as static files to GitHub Pages under `/dnd-encounter-runner/`. There's no application server: the browser calls Supabase directly for auth, Postgres, storage and RPCs. All authorization therefore lives in the database, as RLS policies and `SECURITY INVOKER`/`SECURITY DEFINER` functions. We chose this so a solo project would have no server to run, pay for or secure. The deploy workflow runs Drizzle migrations against production before it publishes.

## Considered Options

- **Fly.io container** (Docker, nginx, Node 24 builder). This was the first deploy target (Feb 2026, PR #1). PR #9 replaced it with GitHub Pages because a container only served static files. The last Fly.io files were removed in d84e386.

## Consequences

- Every new table needs RLS policies before the client can use it, and every rule that spans rows needs an RPC. A missing policy is a security hole, not just a bug.
- SPA routing on Pages needs the `404.html` fallback, and the router's `basepath` comes from `import.meta.env.BASE_URL`.
- Moving off Supabase would mean rewriting auth, the RPC layer and every policy, so the lock-in is heavy.
