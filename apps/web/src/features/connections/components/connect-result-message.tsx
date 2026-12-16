import { Match, Switch } from 'solid-js';
import { Alert } from '@/components/ui/alert';
import { connectErrorMessage, type ConnectResult } from '../utils/connect-result';
import { findProvider } from '../utils/providers';

/** The outcome of connecting a service, from the search params it came back with. */
export function ConnectResultMessage(props: { result: ConnectResult }) {
  const name = (id: unknown) => findProvider(id)?.name ?? 'the service';

  return (
    <div aria-live="polite">
      <Switch>
        <Match when={props.result.connected}>
          {(provider) => (
            <p
              role="status"
              class="rounded-lg border border-border bg-muted px-3.5 py-3 text-sm text-foreground"
            >
              {name(provider())} is connected.
            </p>
          )}
        </Match>
        <Match when={props.result.connectError}>
          {(code) => <Alert>{connectErrorMessage(code(), name(props.result.provider))}</Alert>}
        </Match>
      </Switch>
    </div>
  );
}
