import { useQuery } from '@tanstack/solid-query';
import { orpc } from '@/lib/orpc';
import { queryClient } from '@/lib/query-client';

export const connectionsQueryOptions = () => orpc.connections.list.queryOptions();

export const useConnections = () => useQuery(connectionsQueryOptions);

/** For an error boundary's retry: its `reset` alone renders the failed query again. */
export const refetchConnections = () => queryClient.refetchQueries(connectionsQueryOptions());
