import { createSignal, onCleanup, Show } from 'solid-js';
import { FormError } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { connectProvider } from '../api/connect-provider';
import { disconnectProvider } from '../api/disconnect-provider';
import type { Provider } from '../utils/providers';

/** Connects or disconnects a provider, and says so when that fails. */
export function ConnectionButton(props: {
  provider: Provider;
  connected: boolean;
  onDisconnected?: () => void;
}) {
  const [pending, setPending] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  // Connecting leaves the page while pending. Going back can restore it exactly as it was.
  const onPageShow = (event: PageTransitionEvent) => {
    if (event.persisted) setPending(false);
  };
  window.addEventListener('pageshow', onPageShow);
  onCleanup(() => window.removeEventListener('pageshow', onPageShow));

  const connect = async () => {
    setError(null);
    setPending(true);
    try {
      // Leaves the page on success, so stays pending.
      await connectProvider(props.provider.id);
    } catch {
      setError(`We couldn't start connecting ${props.provider.name}. Try again.`);
      setPending(false);
    }
  };

  const disconnect = async () => {
    setError(null);
    setPending(true);
    try {
      await disconnectProvider(props.provider.id);
      props.onDisconnected?.();
    } catch {
      setError(`We couldn't disconnect ${props.provider.name}. Try again.`);
    } finally {
      setPending(false);
    }
  };

  return (
    <div class="flex flex-col items-start">
      <Show
        when={props.connected}
        fallback={
          <Button
            size="sm"
            loading={pending()}
            onClick={connect}
            aria-label={`Connect ${props.provider.name}`}
          >
            Connect
          </Button>
        }
      >
        <Button
          size="sm"
          variant="outline"
          loading={pending()}
          onClick={disconnect}
          aria-label={`Disconnect ${props.provider.name}`}
        >
          Disconnect
        </Button>
      </Show>
      <div class="has-[[role=alert]]:mt-3">
        <FormError message={error()} />
      </div>
    </div>
  );
}
