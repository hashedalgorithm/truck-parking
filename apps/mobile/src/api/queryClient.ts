import { QueryClient } from '@tanstack/react-query';
import { isNotFound } from '@/api/errors';

export const STALE_TIME_MS = 30_000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: STALE_TIME_MS,
      retry: (count, error) => !isNotFound(error) && count < 1,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
    },
  },
});
