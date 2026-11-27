import type { ParkingSpot } from '@truck-parking/shared';
import { SpotUnavailableError } from '../errors';
import type { StoredParkingSpot } from '../repositories/parking-spot-repository';
import { isSpotFree, type SpotReservation, type TimeWindow } from './reservations';

export function withAvailability(
  spots: StoredParkingSpot[],
  reservations: SpotReservation[],
  window?: TimeWindow,
): ParkingSpot[] {
  return spots.map((spot) => ({
    ...spot,
    available: !window || isSpotFree(reservations, spot.id, window),
  }));
}

export function assertSpotFree(
  reservations: SpotReservation[],
  spot: StoredParkingSpot,
  window: TimeWindow,
  requestId: string,
): void {
  if (!isSpotFree(reservations, spot.id, window, requestId)) {
    throw new SpotUnavailableError(spot.label);
  }
}
