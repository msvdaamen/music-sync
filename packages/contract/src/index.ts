import { oc } from '@orpc/contract';
import type { ContractRouterClient } from '@orpc/contract';
import * as z from 'zod';

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  image: z.string().nullable(),
});

export const ProviderIdSchema = z.enum([
  'spotify',
  'apple-music',
  'tidal',
  'youtube-music',
  'deezer',
]);
export type ProviderId = z.infer<typeof ProviderIdSchema>;

/** A music service account the user connected, so the API can call it for them. */
export const ConnectionSchema = z.object({
  provider: ProviderIdSchema,
  /** The user's display name on the service. */
  accountName: z.string().nullable(),
  connectedAt: z.date(),
});
export type Connection = z.infer<typeof ConnectionSchema>;

export const contract = {
  hello: oc
    .input(z.object({ name: z.string().optional() }))
    .output(z.object({ message: z.string() })),

  /** Requires a signed-in user (Better Auth session cookie). */
  me: oc.output(UserSchema),

  /** All require a signed-in user. */
  connections: {
    list: oc.output(z.array(ConnectionSchema)),

    /**
     * Starts connecting a service: send the browser to `url`. The service sends
     * it back to the web app's `/providers`, with `?connected=<provider>` or
     * `?connectError=<code>&provider=<provider>`. `BAD_REQUEST` for a service
     * that can't be connected yet.
     */
    connect: oc.input(z.object({ provider: ProviderIdSchema })).output(z.object({ url: z.url() })),

    disconnect: oc.input(z.object({ provider: ProviderIdSchema })).output(z.void()),
  },
};

export type Contract = typeof contract;

/** Type for the client: `createORPCClient<ContractClient>(link)`. */
export type ContractClient = ContractRouterClient<Contract>;
