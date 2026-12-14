import { createRootRouteWithContext, Outlet } from '@tanstack/solid-router';
import { TanStackRouterDevtools } from '@tanstack/solid-router-devtools';
import type { QueryClient } from '@tanstack/solid-query';
import { SolidQueryDevtools } from '@tanstack/solid-query-devtools';

export interface RouterContext {
  queryClient: QueryClient;
}

const RootLayout = () => (
  <>
    <Outlet />
    {/* Bottom-right, beside the Query devtools button: other corners cover the sidebar's account menu or the logo. */}
    <TanStackRouterDevtools
      position="bottom-right"
      toggleButtonProps={{ style: { right: '64px', bottom: '16px' } }}
    />
    <SolidQueryDevtools buttonPosition="bottom-right" />
  </>
);

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
});
