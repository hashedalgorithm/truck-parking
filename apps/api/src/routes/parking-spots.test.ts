import type { HttpRequest, InvocationContext } from '@azure/functions';
import { describe, expect, it, vi } from 'vitest';
import { InMemoryParkingRequestRepository } from '../repositories/in-memory-parking-request-repository';
import { InMemoryParkingSpotRepository } from '../repositories/in-memory-parking-spot-repository';
import { seedRequests } from '../repositories/seed';
import { seedSpots } from '../repositories/seed-spots';
import { createParkingSpotService } from '../services/parking-spot-service';
import { createSpotHandlers } from './parking-spots';

const context = { log: vi.fn(), error: vi.fn() } as unknown as InvocationContext;
const handlers = createSpotHandlers(
  createParkingSpotService(
    new InMemoryParkingSpotRepository(seedSpots),
    new InMemoryParkingRequestRepository(seedRequests),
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

  it('filters with ?available=true', async () => {
    const res = await handlers.list(fakeRequest('available=true'), context);
    expect(res.jsonBody).toHaveLength(seedSpots.length - 2);
  });

  it('rejects an invalid available value', async () => {
    const res = await handlers.list(fakeRequest('available=maybe'), context);
    expect(res.status).toBe(400);
  });
});
