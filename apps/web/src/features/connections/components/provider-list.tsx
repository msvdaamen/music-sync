import type { Connection } from '@music-sync/contract';
import { Link } from '@tanstack/solid-router';
import { For, Show } from 'solid-js';
import { useConnections } from '../api/get-connections';
import { providers, type Provider } from '../utils/providers';
import { ConnectionButton } from './connection-button';
import { ConnectionStatus } from './connection-status';
import { ProviderLogo } from './provider-logo';

/** Every music service, and whether the user connected it. */
export function ProviderList(props: { onDisconnected?: () => void }) {
  const connections = useConnections();

  return (
    <ul class="grid gap-4 sm:grid-cols-2">
      <For each={providers}>
        {(provider) => (
          <ProviderCard
            provider={provider}
            connection={connections.data.find((c) => c.provider === provider.id)}
            onDisconnected={props.onDisconnected}
          />
        )}
      </For>
    </ul>
  );
}

function ProviderCard(props: {
  provider: Provider;
  connection: Connection | undefined;
  onDisconnected?: () => void;
}) {
  const description = () =>
    props.connection?.accountName
      ? `Signed in as ${props.connection.accountName}.`
      : props.provider.description;

  return (
    <li class="flex flex-col gap-4 rounded-2xl border border-border p-5">
      <div class="flex items-center gap-4">
        <ProviderLogo provider={props.provider} class="size-14" />
        <div class="flex min-w-0 flex-col gap-0.5">
          <h2 class="truncate font-semibold">
            <Show when={props.connection} fallback={props.provider.name}>
              <Link
                to="/providers/$provider"
                params={{ provider: props.provider.id }}
                class="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                {props.provider.name}
              </Link>
            </Show>
          </h2>
          <ConnectionStatus provider={props.provider} connected={!!props.connection} />
        </div>
      </div>
      <Show when={description()}>
        {(text) => <p class="flex-1 text-sm text-muted-foreground">{text()}</p>}
      </Show>
      <Show when={props.provider.available || props.connection}>
        <ConnectionButton
          provider={props.provider}
          connected={!!props.connection}
          onDisconnected={props.onDisconnected}
        />
      </Show>
    </li>
  );
}
