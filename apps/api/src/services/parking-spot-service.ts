import type { TimeWindow } from '../domain/reservations';
import { withAvailability } from '../domain/parking-spots';
import type { ParkingSpotRepository } from '../repositories/parking-spot-repository';
import type { SpotReservationRepository } from '../repositories/spot-reservation-repository';

export type ParkingSpotService = ReturnType<typeof createParkingSpotService>;

export type SpotFilter = { window?: TimeWindow; zone?: string; available?: boolean };

export function createParkingSpotService(
  spots: ParkingSpotRepository,
  reservations: SpotReservationRepository,
) {
  return {
    async list({ window, zone, available }: SpotFilter = {}) {
      const all = withAvailability(await spots.findAll(), await reservations.findAll(), window);
      return all.filter(
        (spot) =>
          (zone === undefined || spot.zone === zone) &&
          (available === undefined || spot.available === available),
      );
    },
  };
}
