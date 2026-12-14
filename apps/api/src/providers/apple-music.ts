import { notImplemented } from './not-implemented.ts';
import type { MusicProvider, ProviderCredentials } from './types.ts';

export function createAppleMusicProvider(_credentials: ProviderCredentials): MusicProvider {
  return notImplemented('apple-music');
}
