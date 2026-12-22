import { QueryClient } from '@tanstack/react-query';

/** Módulo próprio: o SignalR (fora do React) também precisa escrever no mesmo cache. */
export const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });
