import { notImplemented } from './not-implemented.ts';
import type { MusicProvider, ProviderCredentials } from './types.ts';

export function createSpotifyProvider(_credentials: ProviderCredentials): MusicProvider {
  return notImplemented('spotify');
}
