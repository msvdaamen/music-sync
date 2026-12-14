import type { JSX } from '@solidjs/web';

let instances = 0;

// Same artwork as public/favicon.svg. Each instance needs its own gradient id:
// a hidden copy (like the brand panel on mobile) would otherwise blank the rest.
export function Logo(props: { class?: JSX.ClassValue; label?: string }) {
  const gradient = `logo-tile-${++instances}`;
  return (
    <svg
      class={props.class}
      viewBox="0 0 64 64"
      role={props.label ? 'img' : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : 'true'}
    >
      <defs>
        <linearGradient id={gradient} x1="10" y1="0" x2="54" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#2b6e4e" />
          <stop offset="1" stop-color="#0e2b1d" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#${gradient})`} />
      <g fill="none" stroke="#86e8b8" stroke-width="6.4" stroke-linecap="round">
        <path d="M12.44 27.84A20 20 0 0 1 44.31 16.24" />
        <path d="M51.56 36.16A20 20 0 0 1 19.69 47.76" />
      </g>
      <g fill="#86e8b8" stroke="#86e8b8" stroke-width="1.4" stroke-linejoin="round">
        <path d="M48.57 19.56 47.76 11.83 40.87 20.65Z" />
        <path d="M15.43 44.44 16.24 52.17 23.13 43.35Z" />
      </g>
      <g fill="#fff" transform="translate(31.6 30.6) scale(1.18) translate(-32 -32)">
        <ellipse cx="28.4" cy="38.8" rx="5.4" ry="4.3" transform="rotate(-22 28.4 38.8)" />
        <rect x="31.3" y="20.6" width="3.4" height="18.6" rx="1.7" />
        <path d="M33 20.8c1.2 3.8 8 4.8 8 10.6 0 1.7-.5 3.1-1.4 4.2.2-3.8-2.9-6.3-6.6-7.1z" />
      </g>
    </svg>
  );
}
