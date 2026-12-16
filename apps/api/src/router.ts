import { authRouter } from './features/auth/auth.router.ts';
import { connectionsRouter } from './features/connections/connections.router.ts';
import { hello } from './features/hello/hello.router.ts';
import { os } from './orpc.ts';

// Signing in and up is served by Better Auth under /api/auth, not by oRPC.
export const router = os.router({
  hello,
  me: authRouter.me,
  connections: connectionsRouter,
});
