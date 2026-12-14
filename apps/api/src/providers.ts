import type { MusicProvider, ProviderCredentials, ProviderId } from '@music-sync/provider';
import { createAppleMusicProvider } from '@music-sync/apple-music';
import { createDeezerProvider } from '@music-sync/deezer';
import { createSpotifyProvider } from '@music-sync/spotify';
import { createTidalProvider } from '@music-sync/tidal';
import { createYouTubeMusicProvider } from '@music-sync/youtube-music';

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
