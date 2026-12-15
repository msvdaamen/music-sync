import type { ProviderId } from '@music-sync/contract';
import { client, orpc } from '@/lib/orpc';
import { queryClient } from '@/lib/query-client';

export async function disconnectProvider(provider: ProviderId) {
  await client.connections.disconnect({ provider });
  await queryClient.invalidateQueries({ queryKey: orpc.connections.list.key() });
}
