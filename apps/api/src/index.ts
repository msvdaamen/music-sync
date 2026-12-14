import { env } from 'cloudflare:workers';
import { onError } from '@orpc/server';
import { RPCHandler } from '@orpc/server/fetch';
import { createAuth } from './auth.ts';
import { createDb } from './db/index.ts';
import { router } from './router.ts';

const rpc = new RPCHandler(router, {
  interceptors: [onError((error) => console.error(error))],
});

// Explicit types (not `satisfies ExportedHandler<Env>`): `Env` is inferred from
// cloudflare.config.ts, which imports this module, so inferring here is circular.
export default {
  async fetch(request: Request, _env: unknown, ctx: ExecutionContext): Promise<Response> {
    const { db, close } = createDb(env.HYPERDRIVE.connectionString);
    try {
      const auth = createAuth(db, {
        secret: env.BETTER_AUTH_SECRET,
        baseURL: env.BETTER_AUTH_URL,
      });
      const { pathname } = new URL(request.url);

      if (pathname.startsWith('/api/auth/')) return await auth.handler(request);

      const { matched, response } = await rpc.handle(request, {
        prefix: '/api/rpc',
        context: { headers: request.headers, db, auth },
      });
      if (matched) return response;

      return new Response('Not Found', { status: 404 });
    } finally {
      ctx.waitUntil(close());
    }
  },
};
