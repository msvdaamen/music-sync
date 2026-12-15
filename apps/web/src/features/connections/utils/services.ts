import type { ProviderId } from '@music-sync/contract';

export interface Service {
  id: ProviderId;
  name: string;
  description: string;
}

/** The services a user can connect so far. */
export const services: Service[] = [
  {
    id: 'spotify',
    name: 'Spotify',
    description: 'Read your saved songs and playlists, and create playlists for you.',
  },
];

export function findService(id: unknown): Service | undefined {
  return services.find((service) => service.id === id);
}
