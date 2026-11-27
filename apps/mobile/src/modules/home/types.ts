import type { ParkingRequest, ParkingRequestStatus } from '@truck-parking/shared';

export type StatusFilter = ParkingRequestStatus | 'all';

export type LoadState = 'loading' | 'success' | 'error';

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
