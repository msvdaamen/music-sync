import type { MusicProvider, ProviderCredentials, ProviderId } from '@music-sync/provider';
import { createAppleMusicProvider } from '@music-sync/provider-apple-music';
import { createDeezerProvider } from '@music-sync/provider-deezer';
import { createSpotifyProvider } from '@music-sync/provider-spotify';
import { createTidalProvider } from '@music-sync/provider-tidal';
import { createYouTubeMusicProvider } from '@music-sync/provider-youtube-music';

const factories: Record<ProviderId, (credentials: ProviderCredentials) => MusicProvider> = {
  spotify: createSpotifyProvider,
  'apple-music': createAppleMusicProvider,
  tidal: createTidalProvider,
  'youtube-music': createYouTubeMusicProvider,
  deezer: createDeezerProvider,
};

export function createProvider(id: ProviderId, credentials: ProviderCredentials): MusicProvider {
  return factories[id](credentials);
}
