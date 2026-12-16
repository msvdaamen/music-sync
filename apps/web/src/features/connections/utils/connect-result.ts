import type { ProviderId } from '@music-sync/contract';
import { findProvider } from './providers';

/**
 * The search params the API's OAuth callback sends the user back with:
 * `?connected=<provider>` or `?connectError=<code>&provider=<provider>`.
 */
export interface ConnectResult {
  connected?: ProviderId;
  connectError?: string;
  provider?: ProviderId;
}

/** For a route's `validateSearch`. Anything else in the URL is dropped. */
export function parseConnectResult(search: Record<string, unknown>): ConnectResult {
  const connected = findProvider(search.connected);
  if (connected) return { connected: connected.id };
  const provider = findProvider(search.provider);
  if (provider && typeof search.connectError === 'string') {
    return { connectError: search.connectError, provider: provider.id };
  }
  return {};
}

const errorMessages: Record<string, (service: string) => string> = {
  access_denied: (service) =>
    `You didn't allow Music Sync to use ${service}. Nothing was connected.`,
  invalid_state: (service) =>
    `Connecting ${service} took too long, or was started in another tab or account. Try again.`,
};

export function connectErrorMessage(code: string, service: string): string {
  return errorMessages[code]?.(service) ?? `We couldn't connect ${service}. Try again.`;
}
