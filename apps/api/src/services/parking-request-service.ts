import type {
  CreateParkingRequestInput,
  ParkingRequest,
  UpdateStatusInput,
} from '@truck-parking/shared';
import { randomUUID } from 'node:crypto';
import { applyStatusChange, buildParkingRequest } from '../domain/parking-request';
import { assertSpotFree } from '../domain/parking-spots';
import type { SpotReservation } from '../domain/reservations';
import { createMutex } from '../lib/mutex';
import { NotFoundError, ValidationError } from '../errors';
import type { ParkingRequestRepository } from '../repositories/parking-request-repository';
import type { ParkingSpotRepository } from '../repositories/parking-spot-repository';
import type { SpotReservationRepository } from '../repositories/spot-reservation-repository';

export type ParkingRequestService = ReturnType<typeof createParkingRequestService>;

function toReservation(request: ParkingRequest, spotId: string): SpotReservation {
  return {
    id: `reservation_${randomUUID()}`,
    spotId,
    requestId: request.id,
    from: request.requestedFrom,
    until: request.requestedUntil,
  };
}

export function createParkingRequestService(
  repository: ParkingRequestRepository,
  spots: ParkingSpotRepository,
  reservations: SpotReservationRepository,
  generateId: () => string = () => `parking_${randomUUID()}`,
  now: () => string = () => new Date().toISOString(),
) {
  const statusLock = createMutex();

  async function get(id: string): Promise<ParkingRequest> {
    const request = await repository.findById(id);
    if (!request) throw new NotFoundError(id);
    return request;
  }

  return {
    list: () => repository.findAll(),
    get,
    async create(input: CreateParkingRequestInput) {
      return repository.save(buildParkingRequest(generateId(), input, now()));
    },
    updateStatus: (id: string, change: UpdateStatusInput) =>
      statusLock.run(async () => {
        const updated = applyStatusChange(await get(id), change);
        if (change.status === 'approved') {
          if (!(await spots.findById(change.parkingSpotId))) {
            throw new ValidationError('Unknown parking spot', [
              {
                path: 'parkingSpotId',
                message: `Parking spot '${change.parkingSpotId}' does not exist`,
              },
            ]);
          }
          assertSpotFree(
            await reservations.findAll(),
            change.parkingSpotId,
            { from: updated.requestedFrom, until: updated.requestedUntil },
            id,
          );
        }
        if (change.status === 'approved') {
          await reservations.save(toReservation(updated, change.parkingSpotId));
        }
        const saved = await repository.save(updated).catch(async (error: unknown) => {
          await reservations.deleteByRequestId(id);
          throw error;
        });
        if (change.status === 'checked_out') await reservations.deleteByRequestId(id);
        return saved;
      }),
    remove: (id: string) =>
      statusLock.run(async () => {
        if (!(await repository.delete(id))) throw new NotFoundError(id);
        await reservations.deleteByRequestId(id);
      }),
  };
}
