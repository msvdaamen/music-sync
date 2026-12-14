import { createRouter, RouterProvider } from '@tanstack/solid-router';
import { queryClient } from '@/lib/query-client';
import { routeTree } from './routeTree.gen';

const router = createRouter({
  routeTree,
  // Makes the query client available in route loaders via `context.queryClient`
  context: { queryClient },
});

// Register the router instance for type safety
declare module '@tanstack/solid-router' {
  interface Register {
    router: typeof router;
  }
}

export function AppRouter() {
  return <RouterProvider router={router} />;
}
