import { drizzleAdapter } from 'better-auth/adapters/drizzle';
// `better-auth/minimal` leaves out the bundled Kysely adapter; we use Drizzle.
import { betterAuth } from 'better-auth/minimal';
import type { Db } from './db/index.ts';
import * as schema from './db/schema.ts';

export interface AuthOptions {
  secret: string;
  baseURL: string;
  /** Keeps the request alive for work Better Auth defers past the response. */
  waitUntil: (promise: Promise<unknown>) => void;
}

export function createAuth(db: Db, options: AuthOptions) {
  return betterAuth({
    secret: options.secret,
    baseURL: options.baseURL,
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    emailAndPassword: { enabled: true },
    session: {
      // Keep a signed, encrypted copy of the session in a cookie, so most
      // requests are authenticated without a database round trip. The trade-off:
      // a revoked session stays usable for up to `maxAge` on other devices.
      cookieCache: { enabled: true, maxAge: 5 * 60, strategy: 'jwe' },
    },
    // Rate limiting is done in the Worker with Rate Limiting bindings (see
    // src/rate-limit.ts). Better Auth's own limiter keeps counts in isolate
    // memory, which on Workers is neither shared nor long-lived, or in the
    // database, which would add a write to every auth request.
    rateLimit: { enabled: false },
    advanced: {
      database: {
        // Better Auth leaves `id` out of inserts and the database fills it in
        // with uuidv7() (see src/db/auth-schema.ts).
        generateId: 'uuid',
      },
      // Set by Cloudflare's edge; clients can't spoof it.
      ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] },
      // Run deferred work (such as sending emails) after the response instead
      // of delaying it.
      backgroundTasks: { handler: options.waitUntil },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
