import { QueryClient } from '@tanstack/react-query';

// Módulo próprio porque o SignalR, fora do React, também escreve neste cache.
export const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });
