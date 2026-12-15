import { fileURLToPath } from 'node:url';
import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: 'solid',
      autoCodeSplitting: true,
      routesDirectory: './src/app/routes',
      generatedRouteTree: './src/app/routeTree.gen.ts',
    }),
    solid(),
    tailwindcss(),
    // Serves the app the way the assets-only Worker does (SPA fallback) and builds it
    // for `cf deploy` (configured in cloudflare.config.ts).
    cloudflare(),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // 127.0.0.1, not localhost: Spotify only accepts loopback IPs as http redirect
    // URIs, and the OAuth cookies must be on the same host. Open http://127.0.0.1:3000.
    host: '127.0.0.1',
    port: 3000,
    // Same-origin API in development, as in production, where the API Worker's route
    // (music-sync.daamen.dev/api/*) runs in front of this one: no CORS, and auth
    // cookies stay first-party.
    proxy: { '/api': 'http://localhost:8787' },
  },
  optimizeDeps: { exclude: ['@ui-sdk/core'] },
  build: {
    target: 'esnext',
    assetsInlineLimit: 0,
  },
});
