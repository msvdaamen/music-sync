import * as z from 'zod';

export const ProviderIdSchema = z.enum([
  'spotify',
  'apple-music',
  'tidal',
  'youtube-music',
  'deezer',
]);
export type ProviderId = z.infer<typeof ProviderIdSchema>;

/** A track in the shape every provider is mapped to. `id` is the provider's own id. */
export const TrackSchema = z.object({
  id: z.string(),
  title: z.string(),
  artists: z.array(z.string()),
  album: z.string().nullable(),
  /** The best key for matching a track across providers; not every provider returns it. */
  isrc: z.string().nullable(),
  durationMs: z.number().int().nullable(),
});
export type Track = z.infer<typeof TrackSchema>;

export const PlaylistSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  trackCount: z.number().int().nullable(),
});
export type Playlist = z.infer<typeof PlaylistSchema>;
