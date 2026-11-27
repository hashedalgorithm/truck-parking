import { describe, expect, it } from 'vitest';
import { InMemoryParkingRequestRepository } from './in-memory-parking-request-repository';
import { seedRequests } from './seed';

describe('InMemoryParkingRequestRepository.findAll', () => {
  it('orders by createdAt descending, ties broken by id', async () => {
    const [a, b, c] = seedRequests;
    const same = '2026-11-27T10:00:00Z';
    const repo = new InMemoryParkingRequestRepository([
      { ...b!, id: 'parking_b', createdAt: same },
      { ...a!, id: 'parking_a', createdAt: same },
      { ...c!, id: 'parking_c', createdAt: '2026-11-28T10:00:00Z' },
    ]);
    expect((await repo.findAll()).map((r) => r.id)).toEqual([
      'parking_c',
      'parking_a',
      'parking_b',
    ]);
  });
});
