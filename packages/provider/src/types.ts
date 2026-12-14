export const providerIds = ['spotify', 'apple-music', 'tidal', 'youtube-music', 'deezer'] as const;
export type ProviderId = (typeof providerIds)[number];

/** A track in the shape every provider is mapped to. `id` is the provider's own id. */
export interface Track {
  id: string;
  title: string;
  artists: string[];
  album: string | null;
  /** The best key for matching a track across providers; not every provider returns it. */
  isrc: string | null;
  durationMs: number | null;
}

export interface Playlist {
  id: string;
  name: string;
  description: string | null;
  trackCount: number | null;
}

/** The user's token for one provider. App-level keys are passed by the app, not here. */
export interface ProviderCredentials {
  accessToken: string;
}

export interface Page<T> {
  items: T[];
  /** Pass to the same method to get the next page; `null` on the last page. */
  nextCursor: string | null;
}

export interface TrackQuery {
  isrc?: string;
  title: string;
  artist: string;
}

/** What the sync needs from a music service. Each service maps its own API to this. */
export interface MusicProvider {
  readonly id: ProviderId;
  listPlaylists(cursor?: string): Promise<Page<Playlist>>;
  listPlaylistTracks(playlistId: string, cursor?: string): Promise<Page<Track>>;
  createPlaylist(input: { name: string; description?: string }): Promise<Playlist>;
  addTracks(playlistId: string, trackIds: string[]): Promise<void>;
  /** Finds the provider's version of a track, by ISRC when given, else by title and artist. */
  findTrack(query: TrackQuery): Promise<Track | null>;
}
