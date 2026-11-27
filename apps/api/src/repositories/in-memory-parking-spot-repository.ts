import type { ParkingSpotRepository, StoredParkingSpot } from './parking-spot-repository';

export class InMemoryParkingSpotRepository implements ParkingSpotRepository {
  private readonly store = new Map<string, StoredParkingSpot>();

  constructor(initial: StoredParkingSpot[] = []) {
    initial.forEach((spot) => this.store.set(spot.id, spot));
  }

  async findAll(): Promise<StoredParkingSpot[]> {
    return [...this.store.values()].sort((a, b) => a.label.localeCompare(b.label));
  }

  async findById(id: string): Promise<StoredParkingSpot | undefined> {
    return this.store.get(id);
  }
}
