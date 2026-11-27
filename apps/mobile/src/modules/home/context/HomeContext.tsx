import type { ParkingRequest } from '@truck-parking/shared';
import { createContext, useMemo, useState, type ReactNode } from 'react';
import { useRequests } from '../hooks/useRequests';
import type { LoadState, StatusFilter } from '../types';

export type HomeContextValue = {
  filter: StatusFilter;
  setFilter: (filter: StatusFilter) => void;
  visibleRequests: ParkingRequest[];
  state: LoadState;
  refreshing: boolean;
  refreshFailed: boolean;
  refresh: () => void;
  retry: () => void;
};

export const HomeContext = createContext<HomeContextValue | null>(null);

export function HomeProvider({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const { requests, state, refreshing, refreshFailed, refresh, retry } = useRequests();

  const value = useMemo(
    () => ({
      filter,
      setFilter,
      visibleRequests:
        filter === 'all' ? requests : requests.filter((request) => request.status === filter),
      state,
      refreshing,
      refreshFailed,
      refresh,
      retry,
    }),
    [filter, requests, state, refreshing, refreshFailed, refresh, retry],
  );

  return <HomeContext.Provider value={value}>{children}</HomeContext.Provider>;
}
