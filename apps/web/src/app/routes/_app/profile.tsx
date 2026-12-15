import { createFileRoute } from '@tanstack/solid-router';
import { Errored, Loading } from 'solid-js';
import { Button } from '@/components/ui/button';
import { ProfileDetails } from '@/features/auth/components/profile-details';
import { ConnectResultMessage } from '@/features/connections/components/connect-result-message';
import { ConnectedServices } from '@/features/connections/components/connected-services';
import { parseConnectResult } from '@/features/connections/utils/connect-result';

export const Route = createFileRoute('/_app/profile')({
  // Where the API sends the user back after connecting a music service.
  validateSearch: parseConnectResult,
  component: ProfilePage,
});

function ProfilePage() {
  const search = Route.useSearch();

  return (
    <main class="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6 lg:py-10">
      <h1 class="text-2xl font-semibold">Profile</h1>
      <Errored
        fallback={(error, reset) => (
          <div role="alert" class="flex flex-col items-start gap-2">
            <p>Couldn't load your profile: {String(error())}</p>
            <Button variant="outline" onClick={reset}>
              Try again
            </Button>
          </div>
        )}
      >
        <Loading fallback={<p>Loading…</p>}>
          <ProfileDetails />
        </Loading>
      </Errored>

      <section class="flex flex-col gap-3" aria-labelledby="connected-services">
        <div class="flex flex-col gap-1">
          <h2 id="connected-services" class="text-lg font-semibold">
            Connected services
          </h2>
          <p class="text-sm text-muted-foreground">
            Music Sync uses these to read and update your library. You still sign in with your email
            and password.
          </p>
        </div>
        <ConnectResultMessage result={search()} />
        <Errored
          fallback={(error, reset) => (
            <div role="alert" class="flex flex-col items-start gap-2">
              <p>Couldn't load your connected services: {String(error())}</p>
              <Button variant="outline" onClick={reset}>
                Try again
              </Button>
            </div>
          )}
        >
          <Loading fallback={<p>Loading…</p>}>
            <ConnectedServices />
          </Loading>
        </Errored>
      </section>
    </main>
  );
}
