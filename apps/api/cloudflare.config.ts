import { bindings, defineConfig, triggers } from 'cf/config';
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' };

export default defineConfig(({ mode }) => ({
  worker: {
    name: 'music-sync-api',
    compatibilityDate: '2026-12-08',
    // Better Auth uses AsyncLocalStorage (node:async_hooks); pg needs node:net etc.
    compatibilityFlags: ['nodejs_compat'],
    entrypoint,
    // The API lives under the web app's domain. This route runs in front of the web
    // Worker (whose custom domain creates the DNS record), so the API is same-origin
    // with the app. It also turns off the workers.dev URL.
    triggers: [triggers.fetch({ pattern: 'music-sync.daamen.dev/api/*', zone: 'daamen.dev' })],
    env: {
      HYPERDRIVE: bindings.hyperdrive({
        // TODO: set to the ID of a Hyperdrive config before deploying
        // (`cf cli search "create hyperdrive config"`). Not used locally.
        id: 'TODO',
        dev: {
          // The Postgres from compose.yaml in the repo root.
          connectionString: 'postgres://music_sync:music_sync@localhost:5432/music_sync',
        },
      }),
      // The public origin the browser uses for /api: the web app's. In development
      // the web app's Vite server proxies /api to this Worker. It is 127.0.0.1, not
      // localhost, because Spotify rejects localhost redirect URIs.
      BETTER_AUTH_URL: bindings.text(
        mode === 'development' ? 'http://127.0.0.1:3000' : 'https://music-sync.daamen.dev',
      ),
      // Local value lives in .dev.vars
      BETTER_AUTH_SECRET: bindings.secret(),
      // Encrypts music service tokens in the database and the OAuth state cookie
      // (src/crypto.ts). Changing it makes every connected service need connecting
      // again. Local value lives in .dev.vars.
      CONNECTIONS_SECRET: bindings.secret(),
      // The app at https://developer.spotify.com/dashboard, with the redirect URI
      // <BETTER_AUTH_URL>/api/connections/spotify/callback. Local values live in .dev.vars.
      SPOTIFY_CLIENT_ID: bindings.secret(),
      SPOTIFY_CLIENT_SECRET: bindings.secret(),
      // Rate limiters (src/rate-limit.ts). A namespace is any integer you pick,
      // unique within the Cloudflare account; nothing has to be created first.
      // General limit per client IP, for every request.
      RATE_LIMITER: bindings.rateLimit({
        namespace: '1001',
        simple: { limit: 100, period: 10 },
      }),
      // Strict limit per client IP and path, for sign-in, sign-up and other
      // auth endpoints that check a password or send an email.
      AUTH_RATE_LIMITER: bindings.rateLimit({
        namespace: '1002',
        simple: { limit: 5, period: 60 },
      }),
    },
  },
}));
