oRPC + Better Auth + Drizzle (Postgres) on Cloudflare Workers. The API contract lives in `packages/contract`.

```txt
pnpm install
docker compose up -d     # from the repo root: local Postgres
pnpm db:migrate          # apply migrations
pnpm dev
```

`.dev.vars` needs `BETTER_AUTH_SECRET=<random string>` (e.g. `openssl rand -base64 32`).

- `pnpm db:generate` creates a migration after changing `src/db/` schema.
- `pnpm typecheck` regenerates the `Env` type from `cloudflare.config.ts`.

Endpoints: `/api/auth/*` (Better Auth), `/api/rpc/*` (oRPC). In production the Worker runs on the route `music-sync.daamen.dev/api/*`, under the web app's domain. The dev server runs on port 8787; the web app (port 3000) proxies `/api` to it, so open the app at http://localhost:3000.

Releases are manual: run the Release workflow (`.github/workflows/release.yml`) on `main` from the Actions tab or with `gh workflow run release.yml`. It builds both apps, applies migrations to the production database, deploys this Worker (`music-sync-api`), then the web app. It needs a Hyperdrive config for the production Postgres, with its ID in `cloudflare.config.ts`, and the secrets listed at the top of that workflow in the `production` GitHub environment. Set the Worker's `BETTER_AUTH_SECRET` in the Cloudflare dashboard; deploys keep it.

`pnpm run deploy` (plain `pnpm deploy` is a built-in pnpm command) deploys by hand; it does not apply migrations.
