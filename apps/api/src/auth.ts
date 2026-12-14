import { drizzleAdapter } from 'better-auth/adapters/drizzle';
// `better-auth/minimal` leaves out the bundled Kysely adapter; we use Drizzle.
import { betterAuth } from 'better-auth/minimal';
import type { Db } from './db/index.ts';
import * as schema from './db/schema.ts';

export function createAuth(db: Db, options: { secret: string; baseURL: string }) {
  return betterAuth({
    secret: options.secret,
    baseURL: options.baseURL,
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    emailAndPassword: { enabled: true },
  });
}

export type Auth = ReturnType<typeof createAuth>;
