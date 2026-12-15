import { notImplemented } from '@music-sync/provider';
import type { MusicProvider, ProviderCredentials } from '@music-sync/provider';

export { createSpotifyOAuth, spotifyScopes } from './oauth.ts';

export function createSpotifyProvider(_credentials: ProviderCredentials): MusicProvider {
  return notImplemented('spotify');
}
