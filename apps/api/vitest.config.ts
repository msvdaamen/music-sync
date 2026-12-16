import { defineConfig } from 'vitest/config';

// Not vite.config.ts: that one runs the Worker. Services don't import
// `cloudflare:workers`, so plain Node is enough to test them.
export default defineConfig({ test: { include: ['src/**/*.test.ts'] } });
