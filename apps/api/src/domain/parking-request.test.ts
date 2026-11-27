import { describe, expect, it } from 'vitest';
import { InvalidTransitionError, ValidationError } from '../errors';
import { seedRequests } from '../repositories/seed';
import { applyStatusChange, buildParkingRequest } from './parking-request';

const input = {
  driverName: 'Ada',
  licensePlate: 'X-1',
  truckType: 'solo',
  requestedFrom: '2026-12-01T08:00:00Z',
  requestedUntil: '2026-12-01T10:00:00Z',
} as const;

const pending = seedRequests.find((r) => r.status === 'pending')!;

describe('buildParkingRequest', () => {
  it('sets id and pending status', () => {
    expect(buildParkingRequest('parking_1', input)).toEqual({
      ...input,
      id: 'parking_1',
      status: 'pending',
    });
  });

  it.each(['2026-12-01T08:00:00Z', '2026-12-01T07:00:00Z'])(
    'rejects requestedUntil %s that is not after requestedFrom',
    (requestedUntil) => {
      expect(() => buildParkingRequest('parking_1', { ...input, requestedUntil })).toThrow(
        ValidationError,
      );
    },
  );
});

describe('applyStatusChange', () => {
  it('stores parkingSpotId on approval', () => {
    const result = applyStatusChange(pending, { status: 'approved', parkingSpotId: 'A-1' });
    expect(result).toMatchObject({ status: 'approved', parkingSpotId: 'A-1' });
  });

  it('keeps the spot on later transitions', () => {
    const approved = applyStatusChange(pending, { status: 'approved', parkingSpotId: 'A-1' });
    expect(applyStatusChange(approved, { status: 'checked_in' }).parkingSpotId).toBe('A-1');
  });

  it('throws on an invalid transition', () => {
    expect(() => applyStatusChange(pending, { status: 'checked_in' })).toThrow(
      InvalidTransitionError,
    );
  });
});
