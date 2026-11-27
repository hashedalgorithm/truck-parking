import type { ParkingSpot } from '@truck-parking/shared';

export type StoredParkingSpot = Omit<ParkingSpot, 'available'>;

export type ParkingSpotRepository = {
  findAll(): Promise<StoredParkingSpot[]>;
  findById(id: string): Promise<StoredParkingSpot | undefined>;
};
