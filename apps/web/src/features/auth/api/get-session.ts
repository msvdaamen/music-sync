import { queryOptions } from '@tanstack/solid-query';
import { authClient } from '@/lib/auth-client';

export const sessionQueryOptions = queryOptions({
  queryKey: ['session'],
  queryFn: async () => {
    const { data, error } = await authClient.getSession();
    if (error) throw error;
    return data;
  },
});
