import { createFileRoute, Outlet, redirect, useNavigate, useRouter } from '@tanstack/solid-router';
import { Errored, Loading } from 'solid-js';
import { AppSidebar } from '@/components/layouts/app-sidebar';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { sessionQueryOptions } from '@/features/auth/api/get-session';
import { UserMenu } from '@/features/auth/components/user-menu';
import { ProvidersMenu } from '@/features/connections/components/providers-menu';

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
  component: AppLayout,
});

function AppLayout() {
  const navigate = useNavigate();

  return (
    <div class="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <AppSidebar
        account={
          <Errored
            fallback={(_, reset) => (
              <Button variant="ghost" size="sm" onClick={reset}>
                Couldn't load your account. Retry
              </Button>
            )}
          >
            <Loading fallback={<AccountSkeleton />}>
              <UserMenu onSignedOut={() => navigate({ to: '/auth/sign-in' })} />
            </Loading>
          </Errored>
        }
      >
        <ProvidersMenu />
      </AppSidebar>
      <Outlet />
    </div>
  );
}

function AccountSkeleton() {
  return (
    <div aria-hidden="true" class="flex items-center gap-2 p-1 lg:h-12 lg:p-2">
      <div class="size-8 shrink-0 animate-pulse rounded-lg bg-muted" />
      <div class="hidden flex-1 flex-col gap-1.5 lg:flex">
        <div class="h-3 w-24 animate-pulse rounded bg-muted" />
        <div class="h-2.5 w-32 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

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
