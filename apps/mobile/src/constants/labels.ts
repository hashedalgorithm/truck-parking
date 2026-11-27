import type { ParkingRequestStatus, TruckType } from '@truck-parking/shared';

export const STATUS_LABELS: Record<ParkingRequestStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  checked_in: 'Checked in',
  checked_out: 'Checked out',
};

export const TRUCK_TYPE_LABELS: Record<TruckType, string> = {
  solo: 'Solo truck',
  semi: 'Semi truck',
  tanker: 'Tanker truck',
};
