# AGENTS.md

An [oRPC](https://orpc.dev) API on Cloudflare Workers, with [Better Auth](https://better-auth.com) and [Drizzle](https://orm.drizzle.team) on Postgres.

## Architecture

```
src/
  index.ts        the Worker: rate limit, database, container, then the route
  container.ts    composition root: creates and wires every service from `env` and the database
  orpc.ts         base implementers: `os` (public), `authed` (signed-in user, adds `context.user`)
  router.ts       puts the feature routers together
  core/           shared by every feature: db/client.ts, errors.ts, crypto.ts, rate-limit.ts, middleware/
  features/
    auth/         Better Auth, its tables, and `me`
    connections/  connecting music services, and their tokens
    providers/    the registry of music service packages
    hello/
```

A request goes **router → service → repository**. The file name says which layer a file is in:

| File                      | Does                                                                                                             | Doesn't                                               |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `<feature>.router.ts`     | Implements the contract: gets a service from `context.container`, maps its result to the contract's shape        | Hold logic, query the database                        |
| `<feature>.service.ts`    | The logic, and which queries share a transaction (`db.transaction`, passing `tx` on)                             | Know oRPC, the contract, HTTP or `env`; write queries |
| `<feature>.repository.ts` | The queries for the feature's tables. Methods take an optional `executor` (a transaction), default: the database | Decide anything                                       |
| `<feature>.schema.ts`     | The Drizzle tables                                                                                               |                                                       |

- **`pnpm lint` enforces this** with import rules in `oxlint.config.ts`. Change the rules there when a layer really has to change; don't disable them in a file.
- **Dependencies are constructor arguments.** Only `container.ts` calls `new` on a service or repository, and only `index.ts` reads `env`. The container lives for one request, because a Worker can't reuse a database connection across requests; its getters create things on first use.
- **Features use each other's services,** never each other's repositories. A schema may import another feature's schema for a foreign key.
- **Errors.** Services throw an `AppError` (`core/errors.ts`) for what the client should hear about; the error-mapping middleware turns it into the `ORPCError` with the same code. Add a code to `AppErrorCode` when you need one. Any other error is a bug, and answers 500 without details.
- **A new feature:** contract first (`packages/contract`), then `features/<name>/` with the files it needs, getters in `container.ts`, and its router in `router.ts`. Small features don't need every file: `hello` is only a router.
- **Tests.** `pnpm test` (Vitest, plain Node) runs `*.test.ts` next to the code. Test services with a fake repository (`connections.test-support.ts`). Locking isn't covered: the fake doesn't lock.

## How things work

- **Contract-first.** The API contract (procedures + Zod schemas) lives in `packages/contract` (`@music-sync/contract`). Add or change procedures there first. Use Zod everywhere (Better Auth already ships it); do not add Valibot. Only routers and `orpc.ts` import the contract: the rest, the provider packages included, uses its own types.
- **Music providers.** `packages/provider` (`@music-sync/provider`) holds the shared types (`MusicProvider`, `ProviderId`, `Track`, `Playlist`). Each service is its own package, `packages/providers/<service>` (`@music-sync/<service>`), depending only on `@music-sync/provider`, and exports a class (`SpotifyProvider`) that implements `MusicProvider`. Until a service is finished its class extends `NotImplementedProvider`, whose methods all reject, and overrides them one at a time. `features/providers/provider-registry.ts` is the one place that knows all of them.
- **Routes.** `/api/auth/*` goes to Better Auth, `/api/connections/<provider>/callback` to `ConnectCallbackHandler`, `/api/rpc/*` to oRPC's `RPCHandler`. Everything the API serves stays under `/api`: in production it runs on the route `music-sync.daamen.dev/api/*` (`triggers` in `cloudflare.config.ts`), in front of the web app's Worker on the same domain. The signature of `fetch` in `src/index.ts` is annotated by hand on purpose: `Env` is inferred from `cloudflare.config.ts`, which imports that module, so inferred types there become circular.
- **Connected services are not Better Auth.** Users sign in to Music Sync with Better Auth (email and password). Connecting a music service is a separate OAuth 2.0 flow (authorization code + PKCE) in `features/connections/connect-flow.service.ts`, only to get tokens for calling the service: `connections.connect` returns the service's authorize URL and sets an encrypted state cookie, the service redirects to the callback route, and the tokens land in the `provider_connection` table, encrypted with `CONNECTIONS_SECRET` (`token-cipher.ts`, `core/crypto.ts`). Each service package exports a class that implements `OAuthClient` (`@music-sync/provider`), e.g. `SpotifyOAuth` and its `spotifyScopes`; the provider registry lists the connectable ones.
- **Calling a music service:** `await connectionsService.getProvider(userId, 'spotify')`, from another feature's service. It refreshes an expired token (with the row locked, so requests do not refresh twice) and throws `ConnectionError` when the user has to connect first, which answers `PRECONDITION_FAILED` (`data.reason`: `not_connected` or `reconnect_required`).
- **Database.** Postgres via a Hyperdrive binding (`HYPERDRIVE`); locally it connects to the Postgres in the repo root's `compose.yaml` (`docker compose up -d`). Drizzle uses `pg` (node-postgres), as Cloudflare recommends for Hyperdrive. Drizzle is on 1.0 (RC). Queries are written with `select()` and joins; `db.query` (Relations v2) isn't set up. `features/auth/auth.schema.ts` is generated by the Better Auth CLI and must be regenerated when adding Better Auth plugins that need tables (see its header for the hand edits). `npm run db:generate` writes SQL migrations to `migrations/<timestamp>_<name>/` (one folder per migration); `npm run db:migrate` applies them (`DATABASE_URL`, default: the compose database).
- **Better Auth** is imported from `better-auth/minimal` (no bundled Kysely) with the Drizzle adapter. `WEB_URL` is the public origin the browser uses: `http://127.0.0.1:3000` in development (not `localhost`: Spotify only accepts loopback IPs as http redirect URIs), where the web app's Vite server proxies `/api` to this Worker on port 8787, and `https://music-sync.daamen.dev` in production; `cloudflare.config.ts` is a function of the Vite `mode`.
- **Auth on Workers.** Ids are native Postgres `uuid` columns defaulting to `uuidv7()` (Postgres 18+); Better Auth runs with `generateId: 'uuid'`, so it leaves ids to the database. New tables should do the same. Sessions use the cookie cache (`jwe`, 5 minutes), so `AuthService.authenticate` usually skips the database; `authed` forwards the refreshed cookies through `context.resHeaders`. Better Auth's rate limiter is off; `core/rate-limit.ts` limits requests with Cloudflare Rate Limiting bindings before a database connection is opened.

`cloudflare.config.ts` declares the Worker's entrypoint, and Vite (`@cloudflare/vite-plugin`) builds it.

## Run

The commands below are written for npm. If the project has a `pnpm-lock.yaml`, `yarn.lock`, or `bun.lock`, use that package manager instead.

- `npm install`
- `npm run dev` starts `cf dev`. It is for humans; do not start it to check your work.
- `npm run build` builds; `npm run deploy` deploys with the `cf` CLI. Production deploys run from the manually started Release workflow (`.github/workflows/release.yml`, on `main`; migrations, then this Worker, then the web app), so do not deploy with `npm run deploy` to ship a change.

Cloudflare:

- This project uses the `cf` CLI, not wrangler. Do not add a wrangler config.
- `cf` is in beta. Run `npx cf --help` first; it shows how to find a command with `cf cli search`.
- Bindings (KV, D1, R2, vars) are declared in `cloudflare.config.ts` with the `bindings` helpers from `cf/config`. After changing it, run `npm run typecheck` (it regenerates `.cloudflare/types`) and use the generated global `Env` type (read bindings with `import { env } from 'cloudflare:workers'`). Never write the bindings type by hand.
- `bindings` is imported from `cf/config`: `bindings.kv()`, `bindings.d1()`, `bindings.r2()`, `bindings.text('value')`. Local bindings need no IDs or options, and `cf dev` uses local namespaces, so there is no need to read the `cf/config` types. Do not create Cloudflare resources (KV, D1, R2, Hyperdrive) or set IDs unless the user asks. The Hyperdrive `id` is still a `'TODO'` placeholder; deploying needs a real one.
- A secret (a password, a signing key) is `bindings.secret()`. Put its local value in `.dev.vars` as `NAME=value`; the file is gitignored.

## Docs

For oRPC, start from https://orpc.dev/llms.txt. For Better Auth, https://better-auth.com/llms.txt.

For Cloudflare (bindings, the `cf` CLI, Workers APIs), start from https://developers.cloudflare.com/llms.txt; its pages also serve markdown with `Accept: text/markdown`.
