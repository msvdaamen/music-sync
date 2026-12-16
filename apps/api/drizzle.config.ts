import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/features/*/*.schema.ts',
  out: './migrations',
  dbCredentials: {
    // Defaults to the Postgres from compose.yaml in the repo root.
    url: process.env.DATABASE_URL ?? 'postgres://music_sync:music_sync@localhost:5432/music_sync',
  },
});
