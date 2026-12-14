import { notImplemented } from './not-implemented.ts';
import type { MusicProvider, ProviderCredentials } from './types.ts';

export function createYouTubeMusicProvider(_credentials: ProviderCredentials): MusicProvider {
  return notImplemented('youtube-music');
}
