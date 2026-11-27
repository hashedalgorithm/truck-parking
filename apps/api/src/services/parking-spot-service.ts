import { withAvailability } from '../domain/parking-spots';
import type { ParkingRequestRepository } from '../repositories/parking-request-repository';
import type { ParkingSpotRepository } from '../repositories/parking-spot-repository';

export type ParkingSpotService = ReturnType<typeof createParkingSpotService>;

export function createParkingSpotService(
  spots: ParkingSpotRepository,
  requests: ParkingRequestRepository,
) {
  return {
    async list(filter: { available?: boolean } = {}) {
      const all = withAvailability(await spots.findAll(), await requests.findAll());
      return filter.available === undefined
        ? all
        : all.filter((spot) => spot.available === filter.available);
    },
  };
}
