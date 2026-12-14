import { QueryClientProvider } from '@tanstack/solid-query';
import type { JSX } from '@solidjs/web';
import { queryClient } from '@/lib/query-client';

export function AppProvider(props: { children: JSX.Element }) {
  return <QueryClientProvider client={queryClient}>{props.children}</QueryClientProvider>;
}
