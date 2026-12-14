import { notImplemented } from '@music-sync/provider';
import type { MusicProvider, ProviderCredentials } from '@music-sync/provider';

export function createYouTubeMusicProvider(_credentials: ProviderCredentials): MusicProvider {
  return notImplemented('youtube-music');
}
