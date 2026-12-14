import { env } from 'cloudflare:workers';

/**
 * Rate limiting with Cloudflare's Rate Limiting bindings (declared in
 * cloudflare.config.ts). Counters live at Cloudflare's edge, so they are shared
 * between isolates and need no database. Limits apply per Cloudflare location
 * and are eventually consistent: good for stopping abuse, not exact accounting.
 */

/**
 * Auth endpoints that check a password or send an email. These get the strict
 * limiter, per client and path. Mirrors Better Auth's built-in special rules;
 * add paths here when enabling plugins with similar endpoints.
 */
const SENSITIVE_AUTH_PATHS = [
  '/api/auth/sign-in',
  '/api/auth/sign-up',
  '/api/auth/change-password',
  '/api/auth/change-email',
  '/api/auth/request-password-reset',
  '/api/auth/forget-password',
  '/api/auth/reset-password',
  '/api/auth/send-verification-email',
];

/**
 * Returns a 429 response when the request is over a limit, otherwise null.
 * Runs before any database connection is opened.
 */
export async function rateLimit(request: Request, pathname: string): Promise<Response | null> {
  // Set by Cloudflare's edge; clients can't spoof it. Absent only in odd local setups.
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';

  if (SENSITIVE_AUTH_PATHS.some((path) => pathname.startsWith(path))) {
    const { success } = await env.AUTH_RATE_LIMITER.limit({ key: `${ip}:${pathname}` });
    if (!success) return tooManyRequests(60);
  }

  const { success } = await env.RATE_LIMITER.limit({ key: ip });
  if (!success) return tooManyRequests(10);

  return null;
}

function tooManyRequests(retryAfterSeconds: number) {
  return new Response('Too Many Requests', {
    status: 429,
    headers: { 'Retry-After': String(retryAfterSeconds) },
  });
}
