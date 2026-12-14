import { queryOptions } from '@tanstack/solid-query';
import { createAuthClient } from 'better-auth/client';

export const authClient = createAuthClient({ baseURL: window.location.origin });

export const sessionQueryOptions = queryOptions({
  queryKey: ['session'],
  queryFn: async () => {
    const { data, error } = await authClient.getSession();
    if (error) throw error;
    return data;
  },
});
