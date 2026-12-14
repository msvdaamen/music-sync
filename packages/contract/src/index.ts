import { oc } from '@orpc/contract';
import type { ContractRouterClient } from '@orpc/contract';
import * as z from 'zod';

export * from './music.ts';

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  image: z.string().nullable(),
});

export const contract = {
  hello: oc
    .input(z.object({ name: z.string().optional() }))
    .output(z.object({ message: z.string() })),

  /** Requires a signed-in user (Better Auth session cookie). */
  me: oc.output(UserSchema),
};

export type Contract = typeof contract;

/** Type for the client: `createORPCClient<ContractClient>(link)`. */
export type ContractClient = ContractRouterClient<Contract>;
