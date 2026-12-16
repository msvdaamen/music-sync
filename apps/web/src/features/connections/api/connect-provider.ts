import type { ProviderId } from '@music-sync/contract';
import { client } from '@/lib/orpc';

/**
 * Sends the browser to the service to approve access. It comes back to
 * `/providers` with the result in the search params (see `parseConnectResult`).
 */
export async function connectProvider(provider: ProviderId) {
  const { url } = await client.connections.connect({ provider });
  window.location.assign(url);
}
