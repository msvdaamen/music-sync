import { env } from 'cloudflare:workers';
import type {
  MusicProvider,
  OAuthClient,
  ProviderCredentials,
  ProviderId,
} from '@music-sync/provider';
import { AppleMusicProvider } from '@music-sync/apple-music';
import { DeezerProvider } from '@music-sync/deezer';
import { SpotifyOAuth, SpotifyProvider } from '@music-sync/spotify';
import { TidalProvider } from '@music-sync/tidal';
import { YouTubeMusicProvider } from '@music-sync/youtube-music';
import { getCredentials } from './connections.ts';
import type { Db } from './db/index.ts';

const providers: Record<ProviderId, new (credentials: ProviderCredentials) => MusicProvider> = {
  spotify: SpotifyProvider,
  'apple-music': AppleMusicProvider,
  tidal: TidalProvider,
  'youtube-music': YouTubeMusicProvider,
  deezer: DeezerProvider,
};

/** The services a user can connect so far, with the app's credentials for each. */
const oauthClients: Partial<Record<ProviderId, () => OAuthClient>> = {
  spotify: () =>
    new SpotifyOAuth({
      clientId: env.SPOTIFY_CLIENT_ID,
      clientSecret: env.SPOTIFY_CLIENT_SECRET,
    }),
};

export function createProvider(id: ProviderId, credentials: ProviderCredentials): MusicProvider {
  return new providers[id](credentials);
}

/** `null` for services that can't be connected yet. */
export function getOAuthClient(id: ProviderId): OAuthClient | null {
  return oauthClients[id]?.() ?? null;
}

/**
 * The service as the user: loads (and if needed refreshes) their token.
 * Throws `ConnectionError` (src/connections.ts) when they haven't connected it,
 * or have to connect it again.
 */
export async function getProvider(db: Db, userId: string, id: ProviderId): Promise<MusicProvider> {
  const client = getOAuthClient(id);
  if (!client) throw new Error(`${id} can't be connected yet`);
  return createProvider(id, await getCredentials(db, client, userId, id));
}
