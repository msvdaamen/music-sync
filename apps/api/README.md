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

Endpoints: `/api/auth/*` (Better Auth), `/rpc/*` (oRPC). The dev server runs on port 8787; the web app (port 3000) proxies both paths to it, so open the app at http://localhost:3000.

Before `pnpm deploy`: create a Hyperdrive config for your production Postgres, put its ID in `cloudflare.config.ts`, set the production `BETTER_AUTH_URL` there, and set the `BETTER_AUTH_SECRET` secret.
