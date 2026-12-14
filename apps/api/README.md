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

Before `pnpm run deploy` (plain `pnpm deploy` is a built-in pnpm command): create a Hyperdrive config for your production Postgres, put its ID in `cloudflare.config.ts`, and set the `BETTER_AUTH_SECRET` secret. Deploy the web app too: its custom domain creates the DNS record this Worker's route needs.
