import type {
  MusicProvider,
  Page,
  Playlist,
  ProviderCredentials,
  ProviderId,
  Track,
  TrackQuery,
} from './types.ts';

/**
 * Base class for a provider that isn't finished: every method rejects. A service
 * extends it and overrides one method at a time; once it has them all, it can
 * `implements MusicProvider` directly.
 */
export abstract class NotImplementedProvider implements MusicProvider {
  abstract readonly id: ProviderId;
  protected readonly credentials: ProviderCredentials;

  constructor(credentials: ProviderCredentials) {
    this.credentials = credentials;
  }

  listPlaylists(_cursor?: string): Promise<Page<Playlist>> {
    return this.#reject('listPlaylists');
  }

  listPlaylistTracks(_playlistId: string, _cursor?: string): Promise<Page<Track>> {
    return this.#reject('listPlaylistTracks');
  }

  createPlaylist(_input: { name: string; description?: string }): Promise<Playlist> {
    return this.#reject('createPlaylist');
  }

  addTracks(_playlistId: string, _trackIds: string[]): Promise<void> {
    return this.#reject('addTracks');
  }

  findTrack(_query: TrackQuery): Promise<Track | null> {
    return this.#reject('findTrack');
  }

  #reject(method: keyof MusicProvider): Promise<never> {
    return Promise.reject(new Error(`${this.id}: ${method} is not implemented`));
  }
}
