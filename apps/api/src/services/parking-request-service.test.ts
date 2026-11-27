import { beforeEach, describe, expect, it } from 'vitest';
import {
  InvalidTransitionError,
  NotFoundError,
  SpotUnavailableError,
  ValidationError,
} from '../errors';
import { InMemoryParkingRequestRepository } from '../repositories/in-memory-parking-request-repository';
import { InMemoryParkingSpotRepository } from '../repositories/in-memory-parking-spot-repository';
import { seedRequests } from '../repositories/seed';
import { seedSpots } from '../repositories/seed-spots';
import { createParkingRequestService, type ParkingRequestService } from './parking-request-service';

const input = {
  driverName: 'Ada',
  licensePlate: 'X-1',
  truckType: 'solo',
  requestedFrom: '2026-12-01T08:00:00Z',
  requestedUntil: '2026-12-01T10:00:00Z',
} as const;

const NOW = '2026-11-28T10:00:00Z';

let service: ParkingRequestService;

beforeEach(() => {
  service = createParkingRequestService(
    new InMemoryParkingRequestRepository(seedRequests),
    new InMemoryParkingSpotRepository(seedSpots),
    () => 'parking_new',
    () => NOW,
  );
});

describe('ParkingRequestService', () => {
  it('lists seeded requests newest first by createdAt', async () => {
    const list = await service.list();
    expect(list).toHaveLength(seedRequests.length);
    const times = list.map((r) => Date.parse(r.createdAt));
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  it('creates a pending request with a generated id and persists it', async () => {
    const created = await service.create(input);
    expect(created).toMatchObject({ id: 'parking_new', status: 'pending', createdAt: NOW });
    expect(await service.get('parking_new')).toEqual(created);
  });

  it('rejects an invalid time window', async () => {
    await expect(service.create({ ...input, requestedUntil: input.requestedFrom })).rejects.toThrow(
      ValidationError,
    );
  });

  it('walks the happy path and blocks changes from a final state', async () => {
    const { id } = await service.create(input);
    await service.updateStatus(id, { status: 'approved', parkingSpotId: 'spot_a01' });
    await service.updateStatus(id, { status: 'checked_in' });
    const done = await service.updateStatus(id, { status: 'checked_out' });
    expect(done).toMatchObject({ status: 'checked_out', parkingSpotId: 'spot_a01' });
    await expect(service.updateStatus(id, { status: 'pending' })).rejects.toThrow(
      InvalidTransitionError,
    );
  });

  it('rejects approving with an unknown spot', async () => {
    const { id } = await service.create(input);
    await expect(
      service.updateStatus(id, { status: 'approved', parkingSpotId: 'spot_nope' }),
    ).rejects.toThrow(ValidationError);
  });

  it('rejects approving a spot held by an approved or checked-in request', async () => {
    const { id } = await service.create(input);
    for (const status of ['approved', 'checked_in'] as const) {
      const held = seedRequests.find((r) => r.status === status)!.parkingSpotId!;
      await expect(
        service.updateStatus(id, { status: 'approved', parkingSpotId: held }),
      ).rejects.toThrow(SpotUnavailableError);
    }
  });

  it('serializes parallel approvals so a spot is never double-booked', async () => {
    const [first, second] = seedRequests.filter((r) => r.status === 'pending');
    const approve = (id: string) =>
      service.updateStatus(id, { status: 'approved', parkingSpotId: 'spot_a01' });
    const results = await Promise.allSettled([approve(first!.id), approve(second!.id)]);
    expect(results.map((r) => r.status)).toEqual(['fulfilled', 'rejected']);
    const [, rejected] = results;
    expect(rejected).toMatchObject({ reason: expect.any(SpotUnavailableError) });
  });

  it('frees a spot once its request is checked out', async () => {
    const released = seedRequests.find((r) => r.status === 'checked_out')!.parkingSpotId!;
    const { id } = await service.create(input);
    const approved = await service.updateStatus(id, {
      status: 'approved',
      parkingSpotId: released,
    });
    expect(approved.parkingSpotId).toBe(released);
  });

  it('throws NotFoundError for unknown ids', async () => {
    await expect(service.get('nope')).rejects.toThrow(NotFoundError);
    await expect(service.updateStatus('nope', { status: 'rejected' })).rejects.toThrow(
      NotFoundError,
    );
    await expect(service.remove('nope')).rejects.toThrow(NotFoundError);
  });

  it('removes a request', async () => {
    const id = seedRequests[0]!.id;
    await service.remove(id);
    await expect(service.get(id)).rejects.toThrow(NotFoundError);
  });
});
