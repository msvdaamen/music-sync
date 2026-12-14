import { useQuery, useQueryClient } from '@tanstack/solid-query';
import { createFileRoute, useNavigate } from '@tanstack/solid-router';
import { Button } from '../../components/ui/button';
import { Errored, Loading } from 'solid-js';
import { authClient } from '../../lib/auth';
import { orpc } from '../../lib/orpc';

export const Route = createFileRoute('/_app/')({
  component: Index,
});

function Index() {
  return (
    <main class="mx-auto flex max-w-md flex-col gap-4 p-6">
      <h1 class="text-2xl font-semibold">Music Sync</h1>
      <Errored
        fallback={(error, reset) => (
          <div role="alert" class="flex flex-col items-start gap-2">
            <p>Couldn't reach the API: {String(error())}</p>
            <Button variant="outline" onClick={reset}>
              Try again
            </Button>
          </div>
        )}
      >
        <Loading fallback={<p>Loading…</p>}>
          <Hello />
          <Me />
        </Loading>
      </Errored>
    </main>
  );
}

function Hello() {
  const hello = useQuery(() => orpc.hello.queryOptions({ input: { name: 'Music Sync' } }));
  return <p>{hello.data.message}</p>;
}

function Me() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const me = useQuery(() => orpc.me.queryOptions());

  const signOut = async () => {
    await authClient.signOut();
    // Nothing cached for this user should outlive the session.
    queryClient.clear();
    await navigate({ to: '/auth/sign-in' });
  };

  return (
    <section class="flex flex-col items-start gap-2">
      <p>
        Signed in as <strong>{me.data.name}</strong> ({me.data.email})
      </p>
      <Button variant="outline" onClick={signOut}>
        Sign out
      </Button>
    </section>
  );
}
