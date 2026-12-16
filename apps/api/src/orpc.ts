import { implement } from '@orpc/server';
import type { ResponseHeadersPluginContext } from '@orpc/server/plugins';
import { contract } from '@music-sync/contract';
import type { Container } from './container.ts';
import { UnauthorizedError } from './core/errors.ts';
import { errorMapping } from './core/middleware/error-mapping.ts';

export interface AppContext extends ResponseHeadersPluginContext {
  headers: Headers;
  container: Container;
}

/** Base implementer for every feature's router. */
export const os = implement(contract).$context<AppContext>().use(errorMapping);

/** Implementer for procedures that need a signed-in user; adds `context.user`. */
export const authed = os.use(async ({ context, next }) => {
  const { user, setCookies } = await context.container.authService.authenticate(context.headers);
  for (const cookie of setCookies) context.resHeaders?.append('set-cookie', cookie);
  if (!user) throw new UnauthorizedError('Unauthorized');
  return next({ context: { user } });
});
