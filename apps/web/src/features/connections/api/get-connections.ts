import { useQuery } from '@tanstack/solid-query';
import { orpc } from '@/lib/orpc';

export const connectionsQueryOptions = () => orpc.connections.list.queryOptions();

export const useConnections = () => useQuery(connectionsQueryOptions);
