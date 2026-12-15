import { env } from 'cloudflare:workers';
import { onError } from '@orpc/server';
import { RPCHandler } from '@orpc/server/fetch';
import { ResponseHeadersPlugin } from '@orpc/server/plugins';
import { providerIds } from '@music-sync/provider';
import { createAuth } from './auth.ts';
import { callbackPath, finishConnection } from './connections.ts';
import { createDb } from './db/index.ts';
import { getOAuthClient } from './providers.ts';
import { rateLimit } from './rate-limit.ts';
import { router } from './router.ts';

const rpc = new RPCHandler(router, {
  interceptors: [onError((error) => console.error(error))],
  // Lets procedures set response headers (`context.resHeaders`), such as the
  // refreshed session cookies from `requireAuth`.
  plugins: [new ResponseHeadersPlugin()],
});

// Explicit types (not `satisfies ExportedHandler<Env>`): `Env` is inferred from
// cloudflare.config.ts, which imports this module, so inferring here is circular.
export default {
  async fetch(request: Request, _env: unknown, ctx: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(request.url);

    const limited = await rateLimit(request, pathname);
    if (limited) return limited;

    const { db, close } = createDb(env.HYPERDRIVE.connectionString);
    // Work Better Auth defers past the response; the pool stays open until it's done.
    const background: Promise<unknown>[] = [];
    try {
      const auth = createAuth(db, {
        secret: env.BETTER_AUTH_SECRET,
        baseURL: env.BETTER_AUTH_URL,
        waitUntil: (promise) => background.push(promise),
      });

      if (pathname.startsWith('/api/auth/')) return await auth.handler(request);

      // A music service sending the user back after they approved (or declined)
      // the connection. A plain redirect, so it can't be an oRPC procedure.
      const provider = providerIds.find((id) => pathname === callbackPath(id));
      const client = provider && getOAuthClient(provider);
      if (provider && client && request.method === 'GET') {
        const session = await auth.api.getSession({ headers: request.headers });
        return await finishConnection({
          request,
          db,
          client,
          provider,
          userId: session?.user.id ?? null,
        });
      }

      const { matched, response } = await rpc.handle(request, {
        prefix: '/api/rpc',
        context: { headers: request.headers, db, auth },
      });
      if (matched) return response;

      return new Response('Not Found', { status: 404 });
    } finally {
      ctx.waitUntil(Promise.allSettled(background).then(close));
    }
  },
};
