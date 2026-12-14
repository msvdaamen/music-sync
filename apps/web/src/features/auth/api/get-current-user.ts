import { useQuery } from '@tanstack/solid-query';
import { orpc } from '@/lib/orpc';

export const currentUserQueryOptions = () => orpc.me.queryOptions();

export const useCurrentUser = () => useQuery(currentUserQueryOptions);
