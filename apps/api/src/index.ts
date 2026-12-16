import { env } from 'cloudflare:workers';
import { onError } from '@orpc/server';
import { RPCHandler } from '@orpc/server/fetch';
import { ResponseHeadersPlugin } from '@orpc/server/plugins';
import { Container } from './container.ts';
import { createDb } from './core/db/client.ts';
import { RequestRateLimiter } from './core/rate-limit.ts';
import { sensitiveAuthPaths } from './features/auth/auth.paths.ts';
import { CONNECTIONS_PATH } from './features/connections/connections.paths.ts';
import { router } from './router.ts';

const rpc = new RPCHandler(router, {
  interceptors: [onError((error) => console.error(error))],
  // Lets procedures set response headers (`context.resHeaders`), such as the
  // refreshed session cookies from `authed`.
  plugins: [new ResponseHeadersPlugin()],
});

// Explicit types (not `satisfies ExportedHandler<Env>`): `Env` is inferred from
// cloudflare.config.ts, which imports this module, so inferring here is circular.
export default {
  async fetch(request: Request, _env: unknown, ctx: ExecutionContext): Promise<Response> {
    // First, so a blocked request never opens a database connection.
    const limited = await new RequestRateLimiter({
      general: env.RATE_LIMITER,
      strict: env.AUTH_RATE_LIMITER,
      strictPaths: sensitiveAuthPaths,
    }).check(request);
    if (limited) return limited;

    const db = createDb(env.HYPERDRIVE.connectionString);
    // Work deferred past the response; the database stays open until it's done.
    const background: Promise<unknown>[] = [];
    const container = new Container(env, db, (promise) => background.push(promise));
    try {
      return await route(request, container);
    } finally {
      ctx.waitUntil(Promise.allSettled(background).then(() => db.$client.end()));
    }
  },
};

async function route(request: Request, container: Container): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (pathname.startsWith('/api/auth/')) return container.authService.handle(request);
  if (pathname.startsWith(`${CONNECTIONS_PATH}/`)) {
    const response = await container.connectCallbackHandler.handle(request);
    if (response) return response;
  }

  const { matched, response } = await rpc.handle(request, {
    prefix: '/api/rpc',
    context: { headers: request.headers, container },
  });
  return matched ? response : new Response('Not Found', { status: 404 });
}
