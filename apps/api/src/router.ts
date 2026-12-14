import { ORPCError, implement } from '@orpc/server';
import { contract } from '@music-sync/contract';
import type { Auth } from './auth.ts';
import type { Db } from './db/index.ts';

export interface Context {
  headers: Headers;
  db: Db;
  auth: Auth;
}

const os = implement(contract).$context<Context>();

const requireAuth = os.middleware(async ({ context, next }) => {
  const session = await context.auth.api.getSession({ headers: context.headers });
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
