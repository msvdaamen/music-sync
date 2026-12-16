import { createFileRoute, redirect } from '@tanstack/solid-router';
import { Errored, Loading } from 'solid-js';
import { Button } from '@/components/ui/button';
import { refetchConnections } from '@/features/connections/api/get-connections';
import { ProviderDetails } from '@/features/connections/components/provider-details';
import { ProviderLogo } from '@/features/connections/components/provider-logo';
import { findProvider } from '@/features/connections/utils/providers';

export const Route = createFileRoute('/_app/providers/$provider')({
  beforeLoad: ({ params }) => {
    const provider = findProvider(params.provider);
    if (!provider) throw redirect({ to: '/providers', replace: true });
    return { provider };
  },
  component: ProviderPage,
});

function ProviderPage() {
  const context = Route.useRouteContext();

  return (
    <main class="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6 lg:py-10">
      <div class="flex items-center gap-4">
        <ProviderLogo provider={context().provider} class="size-16" />
        <h1 class="text-2xl font-semibold">{context().provider.name}</h1>
      </div>
      <Errored
        fallback={(error, reset) => (
          <div role="alert" class="flex flex-col items-start gap-2">
            <p>Couldn't load your connection: {String(error())}</p>
            <Button variant="outline" onClick={() => refetchConnections().then(reset)}>
              Try again
            </Button>
          </div>
        )}
      >
        <Loading fallback={<p>Loading…</p>}>
          <ProviderDetails provider={context().provider} />
        </Loading>
      </Errored>
    </main>
  );
}
