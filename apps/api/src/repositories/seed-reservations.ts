import type { SpotReservation } from '../domain/reservations';
import { seedRequests } from './seed';

export const seedReservations: SpotReservation[] = seedRequests.flatMap((request, index) =>
  request.parkingSpotId && (request.status === 'approved' || request.status === 'checked_in')
    ? [
        {
          id: `reservation_seed-${index + 1}`,
          spotId: request.parkingSpotId,
          requestId: request.id,
          from: request.requestedFrom,
          until: request.requestedUntil,
        },
      ]
    : [],
);
