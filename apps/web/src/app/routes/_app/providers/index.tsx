import { createFileRoute } from '@tanstack/solid-router';
import { Errored, Loading } from 'solid-js';
import { Button } from '@/components/ui/button';
import { refetchConnections } from '@/features/connections/api/get-connections';
import { ConnectResultMessage } from '@/features/connections/components/connect-result-message';
import { ProviderList } from '@/features/connections/components/provider-list';
import { parseConnectResult } from '@/features/connections/utils/connect-result';

export const Route = createFileRoute('/_app/providers/')({
  // Where the API sends the user back after connecting a provider.
  validateSearch: parseConnectResult,
  component: ProvidersPage,
});

function ProvidersPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <main class="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6 lg:py-10">
      <div class="flex flex-col gap-1">
        <h1 class="text-2xl font-semibold">Providers</h1>
        <p class="text-sm text-muted-foreground">
          Music Sync uses these to read and update your library. You still sign in with your email
          and password.
        </p>
        <div class="has-[[role]]:mt-4">
          <ConnectResultMessage result={search()} />
        </div>
      </div>
      <Errored
        fallback={(error, reset) => (
          <div role="alert" class="flex flex-col items-start gap-2">
            <p>Couldn't load your providers: {String(error())}</p>
            <Button variant="outline" onClick={() => refetchConnections().then(reset)}>
              Try again
            </Button>
          </div>
        )}
      >
        <Loading fallback={<p>Loading…</p>}>
          {/* Clears the "Spotify is connected" message, which is no longer true. */}
          <ProviderList onDisconnected={() => navigate({ search: {}, replace: true })} />
        </Loading>
      </Errored>
    </main>
  );
}
