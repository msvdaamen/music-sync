import type { ProviderId } from '@music-sync/contract';
import type { MusicProvider } from './types.ts';

/**
 * A provider whose every method rejects. A service starts from this and
 * overrides one method at a time: `{ ...notImplemented('spotify'), listPlaylists }`.
 */
export function notImplemented(id: ProviderId): MusicProvider {
  const reject = (method: keyof MusicProvider) => () =>
    Promise.reject(new Error(`${id}: ${method} is not implemented`));

  return {
    id,
    listPlaylists: reject('listPlaylists'),
    listPlaylistTracks: reject('listPlaylistTracks'),
    createPlaylist: reject('createPlaylist'),
    addTracks: reject('addTracks'),
    findTrack: reject('findTrack'),
  };
}
