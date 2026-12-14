import type { ProviderId } from '@music-sync/contract';
import { createAppleMusicProvider } from './apple-music.ts';
import { createDeezerProvider } from './deezer.ts';
import { createSpotifyProvider } from './spotify.ts';
import { createTidalProvider } from './tidal.ts';
import type { MusicProvider, ProviderCredentials } from './types.ts';
import { createYouTubeMusicProvider } from './youtube-music.ts';

export type { MusicProvider, Page, ProviderCredentials, TrackQuery } from './types.ts';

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
