import { createFileRoute, Link } from '@tanstack/solid-router';

export const Route = createFileRoute('/_app/')({
  component: HomePage,
});

function HomePage() {
  return (
    <main class="mx-auto flex w-full max-w-2xl flex-col gap-2 p-6 lg:py-10">
      <h1 class="text-2xl font-semibold">Music Sync</h1>
      <p class="text-muted-foreground">
        Connect your music services under{' '}
        <Link
          to="/providers"
          class="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          Providers
        </Link>
        .
      </p>
    </main>
  );
}
