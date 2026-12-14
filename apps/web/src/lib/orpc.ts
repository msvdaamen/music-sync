import type { ContractClient } from '@music-sync/contract';
import { createORPCClient } from '@orpc/client';
import { RPCLink } from '@orpc/client/fetch';
import { createTanstackQueryUtils } from '@orpc/tanstack-query';

// Type-only contract import: the Zod schemas stay out of the browser bundle.
const link = new RPCLink({ url: `${window.location.origin}/api/rpc` });

export const client: ContractClient = createORPCClient(link);

export const orpc = createTanstackQueryUtils(client);
