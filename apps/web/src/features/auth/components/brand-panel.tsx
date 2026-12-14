import { For } from 'solid-js';
import { Logo } from '@/components/logo';

const services = [
  { name: 'Spotify', x: 14, y: 18 },
  { name: 'Apple Music', x: 84, y: 14 },
  { name: 'Tidal', x: 92, y: 62 },
  { name: 'YouTube Music', x: 52, y: 92 },
  { name: 'Deezer', x: 8, y: 70 },
];

export function BrandPanel() {
  return (
    <aside class="sticky top-3 m-3 hidden h-[calc(100dvh-1.5rem)] min-h-[36rem] flex-col gap-8 overflow-hidden rounded-3xl bg-brand p-10 text-white lg:flex xl:px-14">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute -top-40 -right-40 size-[32rem] rounded-full bg-brand-accent/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        class="pointer-events-none absolute -bottom-48 -left-32 size-[28rem] rounded-full bg-brand-accent/10 blur-3xl"
      />

      <div class="relative flex max-w-lg flex-col gap-4">
        <p class="text-sm font-medium tracking-wide text-brand-accent uppercase">
          One library, every service
        </p>
        <h2 class="text-4xl leading-[1.1] font-semibold tracking-tight text-balance">
          Your music, wherever you listen.
        </h2>
        <p class="text-base text-pretty text-white/75 xl:text-lg">
          Connect your streaming services and keep playlists, liked songs and saved albums matched
          across all of them. Add a track once, find it everywhere.
        </p>
      </div>

      <SyncDiagram />

      <ul class="relative grid grid-cols-3 gap-6 border-t border-white/15 pt-6 text-sm">
        <li class="flex flex-col gap-1">
          <span class="font-medium">Playlists</span>
          <span class="text-white/65">Kept in order, in both directions</span>
        </li>
        <li class="flex flex-col gap-1">
          <span class="font-medium">Smart matching</span>
          <span class="text-white/65">Finds the same track in each catalog</span>
        </li>
        <li class="flex flex-col gap-1">
          <span class="font-medium">Always current</span>
          <span class="text-white/65">Syncs in the background</span>
        </li>
      </ul>
    </aside>
  );
}

function SyncDiagram() {
  return (
    <div aria-hidden="true" class="relative grid min-h-0 flex-1 place-items-center">
      <div class="relative aspect-[4/3] h-full max-h-96 max-w-full">
        <svg class="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <For each={services}>
            {(service) => (
              <line
                x1="50"
                y1="50"
                x2={service.x}
                y2={service.y}
                stroke="currentColor"
                stroke-width="1.5"
                stroke-dasharray="4 6"
                stroke-linecap="round"
                vector-effect="non-scaling-stroke"
                class="text-brand-accent/60 motion-safe:animate-[sync-flow_1.6s_linear_infinite]"
              />
            )}
          </For>
        </svg>

        <div class="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3">
          <div class="relative grid size-24 place-items-center rounded-full bg-white/10 ring-1 ring-white/25 backdrop-blur-sm">
            <div class="absolute inset-0 rounded-full ring-1 ring-brand-accent/50 motion-safe:animate-ping [animation-duration:2.4s]" />
            <Logo class="size-14 shadow-lg shadow-black/30 rounded-[0.85rem]" />
          </div>
          <span class="rounded-full bg-brand px-3 py-1 text-sm font-medium">Your library</span>
        </div>

        <For each={services}>
          {(service) => (
            <div
              class="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-brand py-1.5 pr-3.5 pl-1.5 text-sm font-medium whitespace-nowrap shadow-lg ring-1 ring-white/20"
              style={{ left: `${service.x}%`, top: `${service.y}%` }}
            >
              <span class="grid size-6 place-items-center rounded-full bg-white/15 text-[0.7rem] font-semibold">
                {service.name[0]}
              </span>
              {service.name}
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
