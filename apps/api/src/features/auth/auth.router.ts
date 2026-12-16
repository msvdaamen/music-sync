import { authed } from '../../orpc.ts';

export const authRouter = {
  me: authed.me.handler(({ context: { user } }) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
  })),
};
