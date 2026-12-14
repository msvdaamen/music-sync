import { fileURLToPath } from 'node:url';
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
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 3000,
    // Same-origin API in development: no CORS, and auth cookies stay first-party.
    proxy: {
      '/api': 'http://localhost:8787',
      '/rpc': 'http://localhost:8787',
    },
  },
  optimizeDeps: { exclude: ['@ui-sdk/core'] },
  build: {
    target: 'esnext',
    assetsInlineLimit: 0,
  },
});
