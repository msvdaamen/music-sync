import { createFileRoute } from '@tanstack/solid-router';
import { Errored, Loading } from 'solid-js';
import { Button } from '@/components/ui/button';
import { ProfileDetails } from '@/features/auth/components/profile-details';

export const Route = createFileRoute('/_app/profile')({
  component: ProfilePage,
});

function ProfilePage() {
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
    </main>
  );
}
