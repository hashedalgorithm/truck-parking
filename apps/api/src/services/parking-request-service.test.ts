import { beforeEach, describe, expect, it } from 'vitest';
import { InvalidTransitionError, NotFoundError, ValidationError } from '../errors';
import { InMemoryParkingRequestRepository } from '../repositories/in-memory-parking-request-repository';
import { seedRequests } from '../repositories/seed';
import { createParkingRequestService, type ParkingRequestService } from './parking-request-service';

const input = {
  driverName: 'Ada',
  licensePlate: 'X-1',
  truckType: 'solo',
  requestedFrom: '2026-12-01T08:00:00Z',
  requestedUntil: '2026-12-01T10:00:00Z',
} as const;

let service: ParkingRequestService;

beforeEach(() => {
  service = createParkingRequestService(
    new InMemoryParkingRequestRepository(seedRequests),
    () => 'parking_new',
  );
});

describe('ParkingRequestService', () => {
  it('lists seeded requests ordered by requestedFrom', async () => {
    const list = await service.list();
    expect(list).toHaveLength(seedRequests.length);
    const times = list.map((r) => Date.parse(r.requestedFrom));
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });

  it('creates a pending request with a generated id and persists it', async () => {
    const created = await service.create(input);
    expect(created).toMatchObject({ id: 'parking_new', status: 'pending' });
    expect(await service.get('parking_new')).toEqual(created);
  });

  it('rejects an invalid time window', async () => {
    await expect(service.create({ ...input, requestedUntil: input.requestedFrom })).rejects.toThrow(
      ValidationError,
    );
  });

  it('walks the happy path and blocks changes from a final state', async () => {
    const { id } = await service.create(input);
    await service.updateStatus(id, { status: 'approved', parkingSpotId: 'A-1' });
    await service.updateStatus(id, { status: 'checked_in' });
    const done = await service.updateStatus(id, { status: 'checked_out' });
    expect(done).toMatchObject({ status: 'checked_out', parkingSpotId: 'A-1' });
    await expect(service.updateStatus(id, { status: 'pending' })).rejects.toThrow(
      InvalidTransitionError,
    );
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
