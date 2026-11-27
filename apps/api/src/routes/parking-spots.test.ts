import type { HttpRequest, InvocationContext } from '@azure/functions';
import { describe, expect, it, vi } from 'vitest';
import { InMemoryParkingSpotRepository } from '../repositories/in-memory-parking-spot-repository';
import { InMemorySpotReservationRepository } from '../repositories/in-memory-spot-reservation-repository';
import { seedReservations } from '../repositories/seed-reservations';
import { seedSpots } from '../repositories/seed-spots';
import { createParkingSpotService } from '../services/parking-spot-service';
import { createSpotHandlers } from './parking-spots';

const context = { log: vi.fn(), error: vi.fn() } as unknown as InvocationContext;
const handlers = createSpotHandlers(
  createParkingSpotService(
    new InMemoryParkingSpotRepository(seedSpots),
    new InMemorySpotReservationRepository(seedReservations),
  ),
);

function fakeRequest(query: string): HttpRequest {
  return {
    method: 'GET',
    url: `http://localhost:7071/api/parking-spots?${query}`,
    query: new URLSearchParams(query),
    params: {},
  } as unknown as HttpRequest;
}

describe('GET /parking-spots', () => {
  it('returns all spots', async () => {
    const res = await handlers.list(fakeRequest(''), context);
    expect(res.status).toBe(200);
    expect(res.jsonBody).toHaveLength(seedSpots.length);
  });

  it('computes availability for a window and filters by zone', async () => {
    const q = 'from=2026-12-04T09:00:00Z&until=2026-12-04T10:00:00Z&zone=B';
    const res = await handlers.list(fakeRequest(q), context);
    expect(res.status).toBe(200);
    expect(res.jsonBody).toHaveLength(4);
    expect(res.jsonBody).toContainEqual(
      expect.objectContaining({ id: 'spot_b01', available: false }),
    );
  });

  it('filters with available=true for a window', async () => {
    const q = 'from=2026-12-04T09:00:00Z&until=2026-12-04T10:00:00Z&available=true';
    const res = await handlers.list(fakeRequest(q), context);
    expect(res.jsonBody).toHaveLength(seedSpots.length - 1);
  });

  it.each([
    'available=maybe',
    'from=2026-12-04T09:00:00Z',
    'until=2026-12-04T09:00:00Z',
    'from=2026-12-04T10:00:00Z&until=2026-12-04T09:00:00Z',
    'from=2026-12-04T10:00:00Z&until=2026-12-04T10:00:00Z',
    'from=tomorrow&until=later',
  ])('rejects invalid query %s', async (query) => {
    const res = await handlers.list(fakeRequest(query), context);
    expect(res.status).toBe(400);
    expect(res.jsonBody).toMatchObject({ code: 'VALIDATION_ERROR' });
  });
});
