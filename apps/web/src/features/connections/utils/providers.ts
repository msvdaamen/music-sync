import type { ProviderId } from '@music-sync/contract';
import appleMusicLogo from '@/assets/providers/apple-music.svg';
import deezerLogo from '@/assets/providers/deezer.svg';
import spotifyLogo from '@/assets/providers/spotify.svg';
import tidalLogo from '@/assets/providers/tidal.svg';
import youtubeMusicLogo from '@/assets/providers/youtube-music.svg';

export interface Provider {
  id: ProviderId;
  name: string;
  description?: string;
  logo: string;
  /** Whether the API can connect it yet (`oauthClients` in the provider registry of apps/api). */
  available: boolean;
}

export const providers: Provider[] = [
  {
    id: 'spotify',
    name: 'Spotify',
    description: 'Read your saved songs and playlists, and create playlists for you.',
    logo: spotifyLogo,
    available: true,
  },
  {
    id: 'apple-music',
    name: 'Apple Music',
    logo: appleMusicLogo,
    available: false,
  },
  {
    id: 'youtube-music',
    name: 'YouTube Music',
    logo: youtubeMusicLogo,
    available: false,
  },
  {
    id: 'tidal',
    name: 'TIDAL',
    logo: tidalLogo,
    available: false,
  },
  {
    id: 'deezer',
    name: 'Deezer',
    logo: deezerLogo,
    available: false,
  },
];

export function findProvider(id: unknown): Provider | undefined {
  return providers.find((provider) => provider.id === id);
}
