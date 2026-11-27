import type { ParkingRequest, ParkingSpot } from '@truck-parking/shared';
import { SpotUnavailableError } from '../errors';
import type { StoredParkingSpot } from '../repositories/parking-spot-repository';

const HOLDING_STATUSES: readonly ParkingRequest['status'][] = ['approved', 'checked_in'];

export function occupiedSpotIds(
  requests: ParkingRequest[],
  excludeRequestId?: string,
): Set<string> {
  const ids = requests
    .filter((r) => r.id !== excludeRequestId && HOLDING_STATUSES.includes(r.status))
    .flatMap((r) => (r.parkingSpotId ? [r.parkingSpotId] : []));
  return new Set(ids);
}

export function withAvailability(
  spots: StoredParkingSpot[],
  requests: ParkingRequest[],
): ParkingSpot[] {
  const occupied = occupiedSpotIds(requests);
  return spots.map((spot) => ({ ...spot, available: !occupied.has(spot.id) }));
}

export function assertSpotFree(
  spotId: string,
  requests: ParkingRequest[],
  requestId: string,
): void {
  if (occupiedSpotIds(requests, requestId).has(spotId)) throw new SpotUnavailableError(spotId);
}
