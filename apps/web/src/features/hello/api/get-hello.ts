import { useQuery } from '@tanstack/solid-query';
import { orpc } from '@/lib/orpc';

export const helloQueryOptions = (name: string) => orpc.hello.queryOptions({ input: { name } });

export const useHello = (name: () => string) => useQuery(() => helloQueryOptions(name()));
