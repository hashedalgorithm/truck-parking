import { useQuery } from '@tanstack/react-query';
import type { ParkingRequest } from '@truck-parking/shared';
import { createContext, useMemo, useState, type ReactNode } from 'react';
import { listRequests } from '@/api/requests';
import { requestKeys } from '@/api/queryKeys';
import type { HomeContextValue, LoadState, StatusFilter } from '../types';

export const HomeContext = createContext<HomeContextValue | null>(null);

interface HomeProviderProps {
  children: ReactNode;
}

export function HomeProvider({ children }: HomeProviderProps) {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const { data, isPending, isError, isRefetching, isRefetchError, refetch } = useQuery({
    queryKey: requestKeys.list(),
    queryFn: listRequests,
  });

  const value = useMemo<HomeContextValue>(() => {
    const requests = data ?? [];
    const state: LoadState = isPending ? 'loading' : isError && !data ? 'error' : 'success';
    return {
      filter,
      setFilter,
      visibleRequests:
        filter === 'all' ? requests : requests.filter((request) => request.status === filter),
      state,
      refreshing: isRefetching,
      refreshFailed: isRefetchError,
      refresh: () => void refetch(),
      retry: () => void refetch(),
    };
  }, [filter, data, isPending, isError, isRefetching, isRefetchError, refetch]);

  return <HomeContext.Provider value={value}>{children}</HomeContext.Provider>;
}
