import { notImplemented } from '@music-sync/provider';
import type { MusicProvider, ProviderCredentials } from '@music-sync/provider';

export function createAppleMusicProvider(_credentials: ProviderCredentials): MusicProvider {
  return notImplemented('apple-music');
}
