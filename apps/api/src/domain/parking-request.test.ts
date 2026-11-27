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

const CREATED_AT = '2026-11-27T10:00:00Z';
const pending = seedRequests.find((r) => r.status === 'pending')!;

describe('buildParkingRequest', () => {
  it('sets id and pending status', () => {
    expect(buildParkingRequest('parking_1', input, CREATED_AT)).toEqual({
      ...input,
      id: 'parking_1',
      status: 'pending',
      createdAt: CREATED_AT,
    });
  });

  it.each(['2026-12-01T08:00:00Z', '2026-12-01T07:00:00Z'])(
    'rejects requestedUntil %s that is not after requestedFrom',
    (requestedUntil) => {
      expect(() =>
        buildParkingRequest('parking_1', { ...input, requestedUntil }, CREATED_AT),
      ).toThrow(ValidationError);
    },
  );
});

describe('applyStatusChange', () => {
  it('stores parkingSpotId on approval', () => {
    const result = applyStatusChange(pending, { status: 'approved', parkingSpotId: 'spot_a01' });
    expect(result).toMatchObject({ status: 'approved', parkingSpotId: 'spot_a01' });
  });

  it('keeps the spot on later transitions', () => {
    const approved = applyStatusChange(pending, { status: 'approved', parkingSpotId: 'spot_a01' });
    expect(applyStatusChange(approved, { status: 'checked_in' }).parkingSpotId).toBe('spot_a01');
  });

  it('throws on an invalid transition', () => {
    expect(() => applyStatusChange(pending, { status: 'checked_in' })).toThrow(
      InvalidTransitionError,
    );
  });
});
