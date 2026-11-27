import type { ParkingRequest } from '@truck-parking/shared';
import { ApiRequestError } from '@/api/errors';

export function successMessage({ status }: ParkingRequest, spotLabel: string | undefined): string {
  switch (status) {
    case 'approved':
      return `Request approved. Spot ${spotLabel ?? ''} assigned.`;
    case 'rejected':
      return 'Request rejected.';
    case 'checked_in':
      return 'Truck checked in.';
    case 'checked_out':
      return 'Truck checked out.';
    case 'pending':
      return 'Request updated.';
  }
}

export function failureMessage(error: Error): string {
  return error instanceof ApiRequestError && error.error.code !== 'INTERNAL_ERROR'
    ? error.message
    : 'Couldn’t confirm the update. Check the current status.';
}
