import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';
import { PortaDaApi } from '@/components/status/porta-da-api';
import { queryClient } from '@/lib/query-client';
import { router } from '@/routes/router';

export function Providers() {
  return (
    <QueryClientProvider client={queryClient}>
      <PortaDaApi>
        <RouterProvider router={router} />
      </PortaDaApi>
    </QueryClientProvider>
  );
}
