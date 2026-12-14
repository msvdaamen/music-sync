import { createFileRoute } from '@tanstack/solid-router';
import { Errored, Loading } from 'solid-js';
import { Button } from '@/components/ui/button';
import { Hello } from '@/features/hello/components/hello';

export const Route = createFileRoute('/_app/')({
  component: HomePage,
});

function HomePage() {
  return (
    <main class="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6 lg:py-10">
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
          <Hello name="Music Sync" />
        </Loading>
      </Errored>
    </main>
  );
}
