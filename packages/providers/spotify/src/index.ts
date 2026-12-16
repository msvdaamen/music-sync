import { NotImplementedProvider } from '@music-sync/provider';

export { SpotifyOAuth, spotifyScopes } from './oauth.ts';

export class SpotifyProvider extends NotImplementedProvider {
  readonly id = 'spotify';
}
