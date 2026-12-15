import type { Connection } from '@music-sync/contract';
import { createSignal, For, Show } from 'solid-js';
import { FormError } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { connectProvider } from '../api/connect-provider';
import { disconnectProvider } from '../api/disconnect-provider';
import { useConnections } from '../api/get-connections';
import { services, type Service } from '../utils/services';

/** The music services the user can connect, and whether they have. */
export function ConnectedServices() {
  const connections = useConnections();

  return (
    <ul class="flex flex-col divide-y divide-border rounded-2xl border border-border">
      <For each={services}>
        {(service) => (
          <ServiceRow
            service={service}
            connection={connections.data.find((c) => c.provider === service.id)}
          />
        )}
      </For>
    </ul>
  );
}

function ServiceRow(props: { service: Service; connection: Connection | undefined }) {
  const [pending, setPending] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  const connect = async () => {
    setError(null);
    setPending(true);
    try {
      // Leaves the page on success, so stays pending.
      await connectProvider(props.service.id);
    } catch {
      setError(`We couldn't start connecting ${props.service.name}. Try again.`);
      setPending(false);
    }
  };

  const disconnect = async () => {
    setError(null);
    setPending(true);
    try {
      await disconnectProvider(props.service.id);
    } catch {
      setError(`We couldn't disconnect ${props.service.name}. Try again.`);
    } finally {
      setPending(false);
    }
  };

  return (
    <li class="flex flex-col gap-3 p-4 sm:p-5">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div class="flex min-w-0 flex-1 flex-col">
          <p class="font-medium">{props.service.name}</p>
          <p class="text-sm text-muted-foreground">
            <Show when={props.connection} fallback={props.service.description}>
              {(connection) =>
                connection().accountName ? `Connected as ${connection().accountName}` : 'Connected'
              }
            </Show>
          </p>
        </div>
        <Show
          when={props.connection}
          fallback={
            <Button size="sm" class="sm:w-28" loading={pending()} onClick={connect}>
              Connect
            </Button>
          }
        >
          <Button
            size="sm"
            variant="outline"
            class="sm:w-28"
            loading={pending()}
            onClick={disconnect}
          >
            Disconnect
          </Button>
        </Show>
      </div>
      <FormError message={error()} />
    </li>
  );
}
