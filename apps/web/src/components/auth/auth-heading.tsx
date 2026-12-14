import type { JSX } from '@solidjs/web';

export function AuthHeading(props: { title: string; children: JSX.Element }) {
  return (
    <header class="flex flex-col gap-2">
      <h1 class="text-3xl font-semibold tracking-tight text-balance">{props.title}</h1>
      <p class="text-muted-foreground">{props.children}</p>
    </header>
  );
}
