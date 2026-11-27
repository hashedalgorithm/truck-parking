import type { ParkingRequest } from '@truck-parking/shared';

export type ParkingRequestRepository = {
  findAll(): Promise<ParkingRequest[]>;
  findById(id: string): Promise<ParkingRequest | undefined>;
  save(request: ParkingRequest): Promise<ParkingRequest>;
  delete(id: string): Promise<boolean>;
};
