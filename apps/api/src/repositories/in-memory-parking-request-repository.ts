import type { ParkingRequest } from '@truck-parking/shared';
import type { ParkingRequestRepository } from './parking-request-repository';

export class InMemoryParkingRequestRepository implements ParkingRequestRepository {
  private readonly store = new Map<string, ParkingRequest>();

  constructor(initial: ParkingRequest[] = []) {
    initial.forEach((request) => this.store.set(request.id, request));
  }

  async findAll(): Promise<ParkingRequest[]> {
    return [...this.store.values()].sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || a.id.localeCompare(b.id),
    );
  }

  async findById(id: string): Promise<ParkingRequest | undefined> {
    return this.store.get(id);
  }

  async save(request: ParkingRequest): Promise<ParkingRequest> {
    this.store.set(request.id, request);
    return request;
  }

  async delete(id: string): Promise<boolean> {
    return this.store.delete(id);
  }
}
