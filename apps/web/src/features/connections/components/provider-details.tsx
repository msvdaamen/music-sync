import { Show } from 'solid-js';
import { useConnections } from '../api/get-connections';
import type { Provider } from '../utils/providers';
import { ConnectionButton } from './connection-button';
import { ConnectionStatus } from './connection-status';

/** The user's connection to one provider. */
export function ProviderDetails(props: { provider: Provider }) {
  const connections = useConnections();
  const connection = () => connections.data.find((c) => c.provider === props.provider.id);

  return (
    <section class="flex flex-col items-start gap-4 rounded-2xl border border-border p-6">
      <ConnectionStatus provider={props.provider} connected={!!connection()} />
      <Show
        when={connection()}
        fallback={
          <Show when={props.provider.description}>
            {(text) => <p class="text-sm text-muted-foreground">{text()}</p>}
          </Show>
        }
      >
        {(current) => (
          <dl class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-sm">
            <Show when={current().accountName}>
              {(name) => (
                <>
                  <dt class="text-muted-foreground">Account</dt>
                  <dd class="truncate font-medium">{name()}</dd>
                </>
              )}
            </Show>
            <dt class="text-muted-foreground">Connected on</dt>
            <dd class="font-medium">
              {current().connectedAt.toLocaleDateString(undefined, { dateStyle: 'long' })}
            </dd>
          </dl>
        )}
      </Show>
      <Show when={props.provider.available || connection()}>
        <ConnectionButton provider={props.provider} connected={!!connection()} />
      </Show>
    </section>
  );
}
