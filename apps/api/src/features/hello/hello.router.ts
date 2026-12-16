import { os } from '../../orpc.ts';

export const hello = os.hello.handler(({ input }) => ({
  message: `Hello ${input.name ?? 'world'}!`,
}));
