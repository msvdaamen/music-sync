import { notImplemented } from './not-implemented.ts';
import type { MusicProvider, ProviderCredentials } from './types.ts';

export function createTidalProvider(_credentials: ProviderCredentials): MusicProvider {
  return notImplemented('tidal');
}
