import type { JSX } from '@solidjs/web';
import { Show } from 'solid-js';
import CircleAlert from '@lucide/solid/icons/circle-exclamation-point';

export function Alert(props: { class?: JSX.ClassValue; children: JSX.Element }) {
  return (
    <div
      role="alert"
      class={[
        'flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/8 px-3.5 py-3 text-sm text-foreground',
        props.class,
      ]}
    >
      <CircleAlert class="mt-0.5 size-4 shrink-0 text-destructive" />
      <div>{props.children}</div>
    </div>
  );
}

// Keeps a live region mounted so screen readers announce the message when it appears.
export function FormError(props: { message: string | null | undefined }) {
  return (
    <div aria-live="polite">
      <Show when={props.message}>{(message) => <Alert>{message()}</Alert>}</Show>
    </div>
  );
}
