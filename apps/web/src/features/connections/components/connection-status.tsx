import CircleCheck from '@lucide/solid/icons/circle-check';
import { Show } from 'solid-js';
import type { Provider } from '../utils/providers';

export function ConnectionStatus(props: { provider: Provider; connected: boolean }) {
  return (
    <Show
      when={props.connected}
      fallback={
        <span class="text-sm text-muted-foreground">
          {props.provider.available ? 'Not connected' : 'Not available yet'}
        </span>
      }
    >
      <span class="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
        <CircleCheck aria-hidden="true" class="size-4 shrink-0" />
        Connected
      </span>
    </Show>
  );
}
