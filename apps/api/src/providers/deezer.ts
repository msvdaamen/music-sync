import { notImplemented } from './not-implemented.ts';
import type { MusicProvider, ProviderCredentials } from './types.ts';

export function createDeezerProvider(_credentials: ProviderCredentials): MusicProvider {
  return notImplemented('deezer');
}
