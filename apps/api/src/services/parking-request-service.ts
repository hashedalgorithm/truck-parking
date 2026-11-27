import type {
  CreateParkingRequestInput,
  ParkingRequest,
  UpdateStatusInput,
} from '@truck-parking/shared';
import { randomUUID } from 'node:crypto';
import { applyStatusChange, buildParkingRequest } from '../domain/parking-request';
import { assertSpotFree } from '../domain/parking-spots';
import { NotFoundError, ValidationError } from '../errors';
import type { ParkingRequestRepository } from '../repositories/parking-request-repository';
import type { ParkingSpotRepository } from '../repositories/parking-spot-repository';

export type ParkingRequestService = ReturnType<typeof createParkingRequestService>;

export function createParkingRequestService(
  repository: ParkingRequestRepository,
  spots: ParkingSpotRepository,
  generateId: () => string = () => `parking_${randomUUID()}`,
  now: () => string = () => new Date().toISOString(),
) {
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
    async updateStatus(id: string, change: UpdateStatusInput) {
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
        assertSpotFree(change.parkingSpotId, await repository.findAll(), id);
      }
      return repository.save(updated);
    },
    async remove(id: string): Promise<void> {
      if (!(await repository.delete(id))) throw new NotFoundError(id);
    },
  };
}
