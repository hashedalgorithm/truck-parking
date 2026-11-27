import { describe, expect, it } from 'vitest';
import { InMemoryParkingSpotRepository } from '../repositories/in-memory-parking-spot-repository';
import { InMemorySpotReservationRepository } from '../repositories/in-memory-spot-reservation-repository';
import { seedReservations } from '../repositories/seed-reservations';
import { seedSpots } from '../repositories/seed-spots';
import { createParkingSpotService } from './parking-spot-service';

const service = createParkingSpotService(
  new InMemoryParkingSpotRepository(seedSpots),
  new InMemorySpotReservationRepository(seedReservations),
);

const unavailableIds = async (filter: Parameters<typeof service.list>[0]) =>
  (await service.list(filter)).filter((s) => !s.available).map((s) => s.id);

describe('ParkingSpotService', () => {
  it('lists all spots sorted by label, all available without a window', async () => {
    const spots = await service.list();
    const labels = spots.map((s) => s.label);
    expect(labels).toHaveLength(seedSpots.length);
    expect(labels).toEqual([...labels].sort());
    expect(spots.every((s) => s.available)).toBe(true);
  });

  it('marks spots with an overlapping reservation unavailable for the window', async () => {
    const window = { from: '2026-12-01T06:00:00Z', until: '2026-12-01T21:00:00Z' };
    expect((await unavailableIds({ window })).sort()).toEqual(['spot_a03', 'spot_t01']);
  });

  it('treats back-to-back windows as available', async () => {
    const window = { from: '2026-12-04T18:00:00Z', until: '2026-12-04T20:00:00Z' };
    expect(await unavailableIds({ window })).toEqual([]);
  });

  it('filters by availability and zone', async () => {
    const window = { from: '2026-12-04T09:00:00Z', until: '2026-12-04T10:00:00Z' };
    const free = await service.list({ window, available: true });
    expect(free).toHaveLength(seedSpots.length - 1);
    const zoneB = await service.list({ window, zone: 'B' });
    expect(zoneB.every((s) => s.zone === 'B')).toBe(true);
    expect(zoneB.find((s) => s.id === 'spot_b01')?.available).toBe(false);
  });
});
