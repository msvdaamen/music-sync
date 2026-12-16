import type {
  MusicProvider,
  OAuthClient,
  OAuthClientConfig,
  ProviderCredentials,
  ProviderId,
} from '@music-sync/provider';
import { AppleMusicProvider } from '@music-sync/apple-music';
import { DeezerProvider } from '@music-sync/deezer';
import { SpotifyOAuth, SpotifyProvider } from '@music-sync/spotify';
import { TidalProvider } from '@music-sync/tidal';
import { YouTubeMusicProvider } from '@music-sync/youtube-music';

const providers: Record<ProviderId, new (credentials: ProviderCredentials) => MusicProvider> = {
  spotify: SpotifyProvider,
  'apple-music': AppleMusicProvider,
  tidal: TidalProvider,
  'youtube-music': YouTubeMusicProvider,
  deezer: DeezerProvider,
};

/** The services a user can connect so far. */
const oauthClients = {
  spotify: SpotifyOAuth,
} satisfies Partial<Record<ProviderId, new (config: OAuthClientConfig) => OAuthClient>>;

/** The app's credentials for each service a user can connect. */
export type OAuthConfigs = Record<keyof typeof oauthClients, OAuthClientConfig>;

/** The one place that knows every music service package. */
export class ProviderRegistry {
  constructor(private readonly configs: OAuthConfigs) {}

  create(id: ProviderId, credentials: ProviderCredentials): MusicProvider {
    return new providers[id](credentials);
  }

  /** `null` for services that can't be connected yet. */
  findOAuthClient(id: ProviderId): OAuthClient | null {
    if (!isConnectable(id)) return null;
    const config = this.configs[id];
    // A secret that isn't set is `undefined` at runtime, whatever its type says, and would
    // send the user to an error page of the service.
    if (!config.clientId || !config.clientSecret) {
      throw new Error(`The client id and secret for ${id} must be set`);
    }
    return new oauthClients[id](config);
  }
}

function isConnectable(id: ProviderId): id is keyof typeof oauthClients {
  return Object.hasOwn(oauthClients, id);
}
