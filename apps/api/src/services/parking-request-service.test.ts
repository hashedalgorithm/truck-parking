import type { ParkingRequest } from '@truck-parking/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  InvalidTransitionError,
  NotFoundError,
  SpotUnavailableError,
  ValidationError,
} from '../errors';
import { InMemoryParkingRequestRepository } from '../repositories/in-memory-parking-request-repository';
import { InMemoryParkingSpotRepository } from '../repositories/in-memory-parking-spot-repository';
import { InMemorySpotReservationRepository } from '../repositories/in-memory-spot-reservation-repository';
import { seedRequests } from '../repositories/seed';
import { seedReservations } from '../repositories/seed-reservations';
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
let counter = 0;

const book = (requestedFrom: string, requestedUntil: string) =>
  service.create({ ...input, requestedFrom, requestedUntil });
const approve = (id: string, parkingSpotId: string) =>
  service.updateStatus(id, { status: 'approved', parkingSpotId });

beforeEach(() => {
  counter = 0;
  service = createParkingRequestService(
    new InMemoryParkingRequestRepository(seedRequests),
    new InMemoryParkingSpotRepository(seedSpots),
    new InMemorySpotReservationRepository(seedReservations),
    () => `parking_${++counter}`,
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
    expect(created).toMatchObject({ id: 'parking_1', status: 'pending', createdAt: NOW });
    expect(await service.get('parking_1')).toEqual(created);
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

  it('rejects approving a spot whose reservation overlaps the request window', async () => {
    const { id } = await book('2026-12-01T22:00:00Z', '2026-12-02T01:00:00Z');
    await expect(approve(id, 'spot_a03')).rejects.toThrow(SpotUnavailableError);
  });

  it('allows back-to-back windows on the same spot', async () => {
    const before = await book('2026-12-04T06:00:00Z', '2026-12-04T08:00:00Z');
    const after = await book('2026-12-04T18:00:00Z', '2026-12-04T20:00:00Z');
    await expect(approve(before.id, 'spot_b01')).resolves.toMatchObject({ status: 'approved' });
    await expect(approve(after.id, 'spot_b01')).resolves.toMatchObject({ status: 'approved' });
  });

  it('serializes parallel overlapping approvals so a spot is never double-booked', async () => {
    const first = await book('2026-12-06T08:00:00Z', '2026-12-06T12:00:00Z');
    const second = await book('2026-12-06T10:00:00Z', '2026-12-06T14:00:00Z');
    const results = await Promise.allSettled([
      approve(first.id, 'spot_a01'),
      approve(second.id, 'spot_a01'),
    ]);
    expect(results.map((r) => r.status)).toEqual(['fulfilled', 'rejected']);
    expect(results[1]).toMatchObject({ reason: expect.any(SpotUnavailableError) });
  });

  it('lets parallel approvals of adjacent windows on the same spot both succeed', async () => {
    const first = await book('2026-12-06T08:00:00Z', '2026-12-06T12:00:00Z');
    const second = await book('2026-12-06T12:00:00Z', '2026-12-06T14:00:00Z');
    const results = await Promise.allSettled([
      approve(first.id, 'spot_a01'),
      approve(second.id, 'spot_a01'),
    ]);
    expect(results.map((r) => r.status)).toEqual(['fulfilled', 'fulfilled']);
  });

  it('only a held reservation blocks a spot: rejected and deleted holders do not', async () => {
    const holder = await book('2026-12-06T08:00:00Z', '2026-12-06T12:00:00Z');
    const rejected = await book('2026-12-06T09:00:00Z', '2026-12-06T11:00:00Z');
    const deleted = await book('2026-12-06T09:00:00Z', '2026-12-06T11:00:00Z');
    const candidate = await book('2026-12-06T10:00:00Z', '2026-12-06T11:00:00Z');
    await approve(holder.id, 'spot_a01');
    await service.updateStatus(rejected.id, { status: 'rejected' });
    await service.remove(deleted.id);
    await expect(approve(candidate.id, 'spot_a01')).rejects.toThrow(SpotUnavailableError);
    await service.remove(holder.id);
    await expect(approve(candidate.id, 'spot_a01')).resolves.toMatchObject({ status: 'approved' });
  });

  describe('store failures', () => {
    class FlakyRequests extends InMemoryParkingRequestRepository {
      failSaves = false;
      override async save(request: ParkingRequest) {
        if (this.failSaves) throw new Error('store down');
        return super.save(request);
      }
    }
    class FlakyReservations extends InMemorySpotReservationRepository {
      failDeletes = false;
      override async deleteByRequestId(requestId: string) {
        if (this.failDeletes) throw new Error('delete failed');
        return super.deleteByRequestId(requestId);
      }
    }

    function setup() {
      const requests = new FlakyRequests(seedRequests);
      const held = new FlakyReservations(seedReservations);
      let n = 0;
      const flakyService = createParkingRequestService(
        requests,
        new InMemoryParkingSpotRepository(seedSpots),
        held,
        () => `parking_flaky_${++n}`,
      );
      return { requests, held, flakyService };
    }

    it('releases the reservation when saving the approved request fails', async () => {
      const { requests, flakyService } = setup();
      const first = await flakyService.create(input);
      const second = await flakyService.create(input);
      requests.failSaves = true;
      await expect(
        flakyService.updateStatus(first.id, { status: 'approved', parkingSpotId: 'spot_a01' }),
      ).rejects.toThrow('store down');
      requests.failSaves = false;
      await expect(
        flakyService.updateStatus(second.id, { status: 'approved', parkingSpotId: 'spot_a01' }),
      ).resolves.toMatchObject({ status: 'approved' });
    });

    it('keeps the holder reservation when a later status change fails to save', async () => {
      const { requests, flakyService } = setup();
      const first = await flakyService.create(input);
      const second = await flakyService.create(input);
      await flakyService.updateStatus(first.id, { status: 'approved', parkingSpotId: 'spot_a01' });
      requests.failSaves = true;
      await expect(flakyService.updateStatus(first.id, { status: 'checked_in' })).rejects.toThrow(
        'store down',
      );
      requests.failSaves = false;
      await expect(
        flakyService.updateStatus(second.id, { status: 'approved', parkingSpotId: 'spot_a01' }),
      ).rejects.toThrow(SpotUnavailableError);
    });

    it('rethrows the original error when the rollback itself fails', async () => {
      const { requests, held, flakyService } = setup();
      const first = await flakyService.create(input);
      requests.failSaves = true;
      held.failDeletes = true;
      await expect(
        flakyService.updateStatus(first.id, { status: 'approved', parkingSpotId: 'spot_a01' }),
      ).rejects.toThrow('store down');
    });
  });

  it('frees the spot when the reservation holder is checked out', async () => {
    const first = await book('2026-12-06T08:00:00Z', '2026-12-06T12:00:00Z');
    const second = await book('2026-12-06T10:00:00Z', '2026-12-06T14:00:00Z');
    await approve(first.id, 'spot_a01');
    await service.updateStatus(first.id, { status: 'checked_in' });
    await service.updateStatus(first.id, { status: 'checked_out' });
    await expect(approve(second.id, 'spot_a01')).resolves.toMatchObject({ status: 'approved' });
  });

  it('frees the spot when the reservation holder is deleted', async () => {
    const first = await book('2026-12-06T08:00:00Z', '2026-12-06T12:00:00Z');
    const second = await book('2026-12-06T10:00:00Z', '2026-12-06T14:00:00Z');
    await approve(first.id, 'spot_a01');
    await service.remove(first.id);
    await expect(approve(second.id, 'spot_a01')).resolves.toMatchObject({ status: 'approved' });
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
