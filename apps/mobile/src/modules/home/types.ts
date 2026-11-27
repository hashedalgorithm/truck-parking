import type { ParkingRequestStatus } from '@truck-parking/shared';

export type StatusFilter = ParkingRequestStatus | 'all';

export type LoadState = 'loading' | 'success' | 'error';
