import { describe, expect, it } from 'vitest';
import { InMemoryParkingRequestRepository } from '../repositories/in-memory-parking-request-repository';
import { InMemoryParkingSpotRepository } from '../repositories/in-memory-parking-spot-repository';
import { seedRequests } from '../repositories/seed';
import { seedSpots } from '../repositories/seed-spots';
import { createParkingSpotService } from './parking-spot-service';

const service = createParkingSpotService(
  new InMemoryParkingSpotRepository(seedSpots),
  new InMemoryParkingRequestRepository(seedRequests),
);

describe('ParkingSpotService', () => {
  it('lists all spots sorted by label', async () => {
    const labels = (await service.list()).map((s) => s.label);
    expect(labels).toHaveLength(seedSpots.length);
    expect(labels).toEqual([...labels].sort());
  });

  it('marks spots held by approved or checked-in requests unavailable', async () => {
    const held = seedRequests
      .filter((r) => r.status === 'approved' || r.status === 'checked_in')
      .map((r) => r.parkingSpotId);
    const spots = await service.list();
    expect(
      spots
        .filter((s) => !s.available)
        .map((s) => s.id)
        .sort(),
    ).toEqual(held.sort());
  });

  it('filters by availability', async () => {
    const available = await service.list({ available: true });
    expect(available.every((s) => s.available)).toBe(true);
    expect(available).toHaveLength(seedSpots.length - 2);
  });
});
