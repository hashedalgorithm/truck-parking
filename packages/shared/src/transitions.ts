import type { ParkingRequestStatus } from './types';

export const STATUS_TRANSITIONS: Readonly<
  Record<ParkingRequestStatus, readonly ParkingRequestStatus[]>
> = {
  pending: ['approved', 'rejected'],
  approved: ['checked_in'],
  checked_in: ['checked_out'],
  rejected: [],
  checked_out: [],
};

export function getAllowedTransitions(
  status: ParkingRequestStatus,
): readonly ParkingRequestStatus[] {
  return STATUS_TRANSITIONS[status];
}

export function canTransition(from: ParkingRequestStatus, to: ParkingRequestStatus): boolean {
  return STATUS_TRANSITIONS[from].includes(to);
}
