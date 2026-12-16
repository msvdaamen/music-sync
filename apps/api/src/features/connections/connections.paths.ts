import type { ProviderId } from '@music-sync/provider';

export const CONNECTIONS_PATH = '/api/connections';

/** Where a music service sends the user back to. */
export function callbackPath(provider: ProviderId) {
  return `${CONNECTIONS_PATH}/${provider}/callback`;
}
