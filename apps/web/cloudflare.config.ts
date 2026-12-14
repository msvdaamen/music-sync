import { defineConfig } from 'cf/config';

// An assets-only Worker: no entrypoint, Vite's client build is the whole site.
export default defineConfig({
  worker: {
    name: 'music-sync-web',
    compatibilityDate: '2026-12-08',
    domains: ['music-sync.daamen.dev'],
    assets: {
      // Client-side routing: unknown paths get index.html (TanStack Router takes over).
      notFoundHandling: 'single-page-application',
    },
  },
});
