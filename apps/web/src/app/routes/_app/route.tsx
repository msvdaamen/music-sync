import { createFileRoute, Outlet, redirect, useRouter } from '@tanstack/solid-router';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { sessionQueryOptions } from '@/features/auth/api/get-session';

// Pathless layout: every route inside `_app/` needs a signed-in user.
export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context, location }) => {
    const session = await context.queryClient.ensureQueryData(sessionQueryOptions);
    if (!session) {
      throw redirect({
        to: '/auth/sign-in',
        search: location.href === '/' ? {} : { redirect: location.href },
        replace: true,
      });
    }
    return { session };
  },
  errorComponent: SessionError,
  component: Outlet,
});

// Shown when the session check itself fails, like the API being down, so a
// signed-in user isn't bounced to the sign-in page by an outage.
function SessionError() {
  const router = useRouter();
  return (
    <main class="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 p-6">
      <Alert>We couldn't reach Music Sync right now. Check your connection and try again.</Alert>
      <Button variant="outline" onClick={() => router.invalidate()}>
        Try again
      </Button>
    </main>
  );
}
