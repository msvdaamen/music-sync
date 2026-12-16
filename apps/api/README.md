oRPC + Better Auth + Drizzle (Postgres) on Cloudflare Workers. The API contract lives in `packages/contract`. `AGENTS.md` describes the architecture.

```txt
pnpm install
docker compose up -d     # from the repo root: local Postgres
pnpm db:migrate          # apply migrations
pnpm dev
```

`.dev.vars` needs:

```txt
BETTER_AUTH_SECRET=<random string>     # e.g. openssl rand -base64 32
CONNECTIONS_SECRET=<random string>     # encrypts music service tokens; 32+ characters
SPOTIFY_CLIENT_ID=<from the Spotify developer dashboard>
SPOTIFY_CLIENT_SECRET=<from the Spotify developer dashboard>
```

For Spotify, create an app at https://developer.spotify.com/dashboard (Web API) and add the redirect URIs `http://127.0.0.1:3000/api/connections/spotify/callback` (development) and `https://music-sync.daamen.dev/api/connections/spotify/callback` (production). While the app is in Spotify's development tier, only the users added under _User Management_ can connect.

- `pnpm db:generate` creates a migration after changing a `*.schema.ts` file.
- `pnpm test` runs the tests.
- `pnpm typecheck` regenerates the `Env` type from `cloudflare.config.ts`.

Endpoints: `/api/auth/*` (Better Auth), `/api/rpc/*` (oRPC). In production the Worker runs on the route `music-sync.daamen.dev/api/*`, under the web app's domain. The dev server runs on port 8787; the web app (port 3000) proxies `/api` to it, so open the app at http://127.0.0.1:3000 (not `localhost`: Spotify rejects `localhost` redirect URIs, and cookies are per host).

Music services are connected at `/api/connections/<provider>/callback` (see `src/features/connections/`); that is not a way to sign in.

Releases are manual: run the Release workflow (`.github/workflows/release.yml`) on `main` from the Actions tab or with `gh workflow run release.yml`. It builds both apps, applies migrations to the production database, deploys this Worker (`music-sync-api`), then the web app. It needs a Hyperdrive config for the production Postgres, with its ID in `cloudflare.config.ts`, and the secrets listed at the top of that workflow in the `production` GitHub environment. Set the Worker's secrets (`BETTER_AUTH_SECRET`, `CONNECTIONS_SECRET`, `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`) in the Cloudflare dashboard; deploys keep them.

`pnpm run deploy` (plain `pnpm deploy` is a built-in pnpm command) deploys by hand; it does not apply migrations.
