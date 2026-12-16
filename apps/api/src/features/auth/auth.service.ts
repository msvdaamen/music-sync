import { drizzleAdapter } from 'better-auth/adapters/drizzle';
// `better-auth/minimal` leaves out the bundled Kysely adapter; we use Drizzle.
import { betterAuth } from 'better-auth/minimal';
import type { Db } from '../../core/db/client.ts';
import { account, session, user, verification } from './auth.schema.ts';

export interface AuthConfig {
  secret: string;
  baseURL: string;
  /** Keeps the request alive for work Better Auth defers past the response. */
  waitUntil: (promise: Promise<unknown>) => void;
}

/** Signing up, signing in and sessions, handled by Better Auth. */
export class AuthService {
  private readonly auth: ReturnType<typeof createAuth>;

  constructor(db: Db, config: AuthConfig) {
    this.auth = createAuth(db, config);
  }

  /** Answers a request to one of Better Auth's own routes (`/api/auth/*`). */
  handle(request: Request): Promise<Response> {
    return this.auth.handler(request);
  }

  /**
   * The signed-in user, or null. Usually answered from the session cookie cache,
   * without the database. `setCookies` holds refreshed cookies (a renewed cookie
   * cache or an extended session): send them along, or the next request misses
   * the cache and goes to the database again.
   */
  async authenticate(headers: Headers) {
    const result = await this.auth.api.getSession({ headers, returnHeaders: true });
    return { user: result.response?.user ?? null, setCookies: result.headers.getSetCookie() };
  }
}

function createAuth(db: Db, config: AuthConfig) {
  return betterAuth({
    secret: config.secret,
    baseURL: config.baseURL,
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: { user, session, account, verification },
    }),
    emailAndPassword: { enabled: true },
    session: {
      // Keep a signed, encrypted copy of the session in a cookie, so most
      // requests are authenticated without a database round trip. The trade-off:
      // a revoked session stays usable for up to `maxAge` on other devices.
      cookieCache: { enabled: true, maxAge: 5 * 60, strategy: 'jwe' },
    },
    // Rate limiting is done in the Worker with Rate Limiting bindings (see
    // src/core/rate-limit.ts). Better Auth's own limiter keeps counts in isolate
    // memory, which on Workers is neither shared nor long-lived, or in the
    // database, which would add a write to every auth request.
    rateLimit: { enabled: false },
    advanced: {
      database: {
        // Better Auth leaves `id` out of inserts and the database fills it in
        // with uuidv7() (see auth.schema.ts).
        generateId: 'uuid',
      },
      // Set by Cloudflare's edge; clients can't spoof it.
      ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] },
      // Run deferred work (such as sending emails) after the response instead
      // of delaying it.
      backgroundTasks: { handler: config.waitUntil },
    },
  });
}
