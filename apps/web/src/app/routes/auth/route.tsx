import { createFileRoute, Link, Outlet, redirect } from '@tanstack/solid-router';
import { BrandPanel } from '@/features/auth/components/brand-panel';
import { Logo } from '@/components/logo';
import { sessionQueryOptions } from '@/features/auth/api/get-session';
import { safeRedirect } from '@/utils/safe-redirect';

export const Route = createFileRoute('/auth')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: safeRedirect(search.redirect),
  }),
  beforeLoad: async ({ context, search }) => {
    // If the API can't be reached, still show the form rather than an error page.
    const session = await context.queryClient
      .ensureQueryData(sessionQueryOptions)
      .catch(() => null);
    if (session) throw redirect({ href: search.redirect ?? '/' });
  },
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div class="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div class="flex flex-col px-6 py-6 sm:px-10 sm:py-8">
        <Link
          to="/"
          class="flex w-fit items-center gap-2.5 rounded-md text-[0.95rem] font-semibold tracking-tight no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Logo class="size-8 shrink-0" />
          Music Sync
        </Link>

        <main class="flex flex-1 items-center justify-center py-12">
          <div class="w-full max-w-sm">
            <Outlet />
          </div>
        </main>

        <footer class="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Music Sync
        </footer>
      </div>

      <BrandPanel />
    </div>
  );
}
