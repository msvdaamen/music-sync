import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [cloudflare()],
  // apps/web proxies /api here in development.
  server: { port: 8787, strictPort: true },
  build: {
    minify: true,
  },
});
