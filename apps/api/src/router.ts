import { ORPCError, implement } from '@orpc/server';
import type { ResponseHeadersPluginContext } from '@orpc/server/plugins';
import { contract } from '@music-sync/contract';
import type { Auth } from './auth.ts';
import type { Db } from './db/index.ts';

export interface Context extends ResponseHeadersPluginContext {
  headers: Headers;
  db: Db;
  auth: Auth;
}

const os = implement(contract).$context<Context>();

const requireAuth = os.middleware(async ({ context, next }) => {
  // Usually answered from the session cookie cache, without the database.
  const { response: session, headers } = await context.auth.api.getSession({
    headers: context.headers,
    returnHeaders: true,
  });
  // Pass on refreshed cookies (a renewed cookie cache or an extended session),
  // or the next request would miss the cache and go to the database again.
  for (const cookie of headers.getSetCookie()) context.resHeaders?.append('set-cookie', cookie);
  if (!session) throw new ORPCError('UNAUTHORIZED');

  return next({ context: { user: session.user, session: session.session } });
});

export const router = os.router({
  hello: os.hello.handler(({ input }) => ({
    message: `Hello ${input.name ?? 'world'}!`,
  })),

  me: os.me.use(requireAuth).handler(({ context: { user } }) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
  })),
});
