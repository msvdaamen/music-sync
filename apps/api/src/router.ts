import { ORPCError, implement } from '@orpc/server';
import type { ResponseHeadersPluginContext } from '@orpc/server/plugins';
import { contract } from '@music-sync/contract';
import type { MusicProvider, ProviderId } from '@music-sync/provider';
import type { Auth } from './auth.ts';
import {
  ConnectionError,
  deleteConnection,
  listConnections,
  startConnection,
} from './connections.ts';
import type { Db } from './db/index.ts';
import { getOAuthClient, getProvider } from './providers.ts';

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

/**
 * For procedures that call a user's music service, after `requireAuth`:
 * `const spotify = await providerFor(context, 'spotify')`. Answers
 * `PRECONDITION_FAILED` (with `data.reason`: `not_connected` or
 * `reconnect_required`) when the user has to connect the service first.
 */
export async function providerFor(
  context: { db: Db; user: { id: string } },
  id: ProviderId,
): Promise<MusicProvider> {
  try {
    return await getProvider(context.db, context.user.id, id);
  } catch (error) {
    if (error instanceof ConnectionError) {
      throw new ORPCError('PRECONDITION_FAILED', {
        message: error.message,
        data: { provider: id, reason: error.code },
      });
    }
    throw error;
  }
}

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

  connections: {
    list: os.connections.list.use(requireAuth).handler(async ({ context }) => {
      const connections = await listConnections(context.db, context.user.id);
      return connections.map((connection) => ({
        provider: connection.provider,
        accountName: connection.accountName,
        connectedAt: connection.createdAt,
      }));
    }),

    connect: os.connections.connect.use(requireAuth).handler(async ({ input, context }) => {
      const client = getOAuthClient(input.provider);
      if (!client) {
        throw new ORPCError('BAD_REQUEST', { message: `${input.provider} can't be connected yet` });
      }
      const { url, cookie } = await startConnection(client, input.provider, context.user.id);
      context.resHeaders?.append('set-cookie', cookie);
      return { url };
    }),

    disconnect: os.connections.disconnect.use(requireAuth).handler(async ({ input, context }) => {
      await deleteConnection(context.db, context.user.id, input.provider);
    }),
  },
});
