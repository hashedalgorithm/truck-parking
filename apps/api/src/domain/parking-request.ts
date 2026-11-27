import type {
  CreateParkingRequestInput,
  ParkingRequest,
  UpdateStatusInput,
} from '@truck-parking/shared';
import { ValidationError } from '../errors';
import { assertTransition } from './transitions';

export function buildParkingRequest(
  id: string,
  input: CreateParkingRequestInput,
  createdAt: string,
): ParkingRequest {
  if (Date.parse(input.requestedUntil) <= Date.parse(input.requestedFrom)) {
    throw new ValidationError('Requested until must be later than requested from', [
      { path: 'requestedUntil', message: 'Requested until must be later than requested from' },
    ]);
  }
  return { ...input, id, status: 'pending', createdAt };
}

export function applyStatusChange(
  request: ParkingRequest,
  change: UpdateStatusInput,
): ParkingRequest {
  assertTransition(request.status, change.status);
  return {
    ...request,
    status: change.status,
    ...(change.status === 'approved' && { parkingSpotId: change.parkingSpotId }),
  };
}
