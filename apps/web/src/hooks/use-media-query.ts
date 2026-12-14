import { createSignal, onCleanup } from 'solid-js';

// Tracks whether a CSS media query matches, like `(min-width: 64rem)`.
export function useMediaQuery(query: string) {
  const media = window.matchMedia(query);
  const [matches, setMatches] = createSignal(media.matches);
  const update = (event: MediaQueryListEvent) => setMatches(event.matches);
  media.addEventListener('change', update);
  onCleanup(() => media.removeEventListener('change', update));
  return matches;
}
