import { bindings, defineConfig } from 'cf/config';
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' };

export default defineConfig(({ mode }) => ({
  worker: {
    name: 'api',
    compatibilityDate: '2026-12-08',
    // Better Auth uses AsyncLocalStorage (node:async_hooks); pg needs node:net etc.
    compatibilityFlags: ['nodejs_compat'],
    entrypoint,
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
      // The public origin the browser uses for /api/auth. In development that's
      // the web app, which proxies /api and /rpc to this Worker.
      // TODO: set the production origin before deploying.
      BETTER_AUTH_URL: bindings.text(
        mode === 'development' ? 'http://localhost:3000' : 'https://TODO.example.com',
      ),
      // Local value lives in .dev.vars
      BETTER_AUTH_SECRET: bindings.secret(),
    },
  },
}));
