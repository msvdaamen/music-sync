/**
 * Rate limiting with Cloudflare's Rate Limiting bindings (declared in
 * cloudflare.config.ts). Counters live at Cloudflare's edge, so they are shared
 * between isolates and need no database. Limits apply per Cloudflare location
 * and are eventually consistent: good for stopping abuse, not exact accounting.
 */
export class RequestRateLimiter {
  constructor(
    private readonly options: {
      /** For every request, per client IP. */
      general: RateLimit;
      /** Also applied to paths starting with one of `strictPaths`, per client IP and path. */
      strict: RateLimit;
      strictPaths: readonly string[];
    },
  ) {}

  /** Returns a 429 response when the request is over a limit, otherwise null. */
  async check(request: Request): Promise<Response | null> {
    const { general, strict, strictPaths } = this.options;
    const { pathname } = new URL(request.url);
    // Set by Cloudflare's edge; clients can't spoof it. Absent only in odd local setups.
    const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';

    if (strictPaths.some((path) => pathname.startsWith(path))) {
      const { success } = await strict.limit({ key: `${ip}:${pathname}` });
      if (!success) return tooManyRequests(60);
    }

    const { success } = await general.limit({ key: ip });
    return success ? null : tooManyRequests(10);
  }
}

function tooManyRequests(retryAfterSeconds: number) {
  return new Response('Too Many Requests', {
    status: 429,
    headers: { 'Retry-After': String(retryAfterSeconds) },
  });
}
