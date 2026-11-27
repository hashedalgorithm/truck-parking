import type {
  CreateParkingRequestInput,
  ParkingRequest,
  UpdateStatusInput,
} from '@truck-parking/shared';
import { randomUUID } from 'node:crypto';
import { applyStatusChange, buildParkingRequest } from '../domain/parking-request';
import { NotFoundError } from '../errors';
import type { ParkingRequestRepository } from '../repositories/parking-request-repository';

export type ParkingRequestService = ReturnType<typeof createParkingRequestService>;

export function createParkingRequestService(
  repository: ParkingRequestRepository,
  generateId: () => string = () => `parking_${randomUUID()}`,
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
      return repository.save(buildParkingRequest(generateId(), input));
    },
    async updateStatus(id: string, change: UpdateStatusInput) {
      return repository.save(applyStatusChange(await get(id), change));
    },
    async remove(id: string): Promise<void> {
      if (!(await repository.delete(id))) throw new NotFoundError(id);
    },
  };
}
