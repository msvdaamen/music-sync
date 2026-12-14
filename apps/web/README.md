Solid 2.0 + TanStack Router single-page app, deployed as an assets-only Cloudflare Worker on https://music-sync.daamen.dev.

```txt
pnpm install
pnpm dev          # http://localhost:3000
```

Run the API's `pnpm dev` (`apps/api`) alongside it: Vite proxies `/api` to it on port 8787.

- `pnpm build` builds the site to `.cloudflare/output`.
- `pnpm serve` serves the built client with `vite preview`.
- `pnpm run deploy` deploys with the `cf` CLI (plain `pnpm deploy` is a built-in pnpm command). The custom domain (`cloudflare.config.ts`) creates the DNS record for `music-sync.daamen.dev`.
- Production releases are manual: run the Release workflow (`.github/workflows/release.yml`) on `main`. It deploys the API first, then this app.

How it's served:

- Every path is a static asset; unknown paths get `index.html`, so client-side routes survive a reload.
- `/api/*` never reaches this Worker in production: the API Worker's route `music-sync.daamen.dev/api/*` runs in front of it. The API is same-origin with the app: no CORS, and auth cookies stay first-party.
