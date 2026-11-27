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

export const TRUCK_TYPE_NAMES: Record<TruckType, string> = {
  solo: 'Solo',
  semi: 'Semi',
  tanker: 'Tanker',
};

export const STATUS_DESCRIPTIONS: Record<ParkingRequestStatus, string> = {
  pending: 'Waiting for review.',
  approved: 'Spot assigned. Waiting for arrival.',
  rejected: 'This request was rejected.',
  checked_in: 'Truck is on site.',
  checked_out: 'Truck has left the site.',
};
