import { PARKING_REQUEST_STATUSES, type ParkingRequestStatus } from '@truck-parking/shared';
import { describe, expect, it } from 'vitest';
import { InvalidTransitionError } from '../errors';
import { assertTransition } from './transitions';

const allowed: [ParkingRequestStatus, ParkingRequestStatus][] = [
  ['pending', 'approved'],
  ['pending', 'rejected'],
  ['approved', 'checked_in'],
  ['checked_in', 'checked_out'],
];

describe('assertTransition', () => {
  it.each(allowed)('allows %s -> %s', (from, to) => {
    expect(() => assertTransition(from, to)).not.toThrow();
  });

  const forbidden = PARKING_REQUEST_STATUSES.flatMap((from) =>
    PARKING_REQUEST_STATUSES.map((to) => [from, to] as const),
  ).filter(([from, to]) => !allowed.some(([f, t]) => f === from && t === to));

  it.each(forbidden)('rejects %s -> %s', (from, to) => {
    expect(() => assertTransition(from, to)).toThrow(InvalidTransitionError);
  });
});

describe('assertTransition messages', () => {
  const messageOf = (from: ParkingRequestStatus, to: ParkingRequestStatus) => {
    try {
      assertTransition(from, to);
    } catch (error) {
      return error instanceof Error ? error.message : undefined;
    }
    return undefined;
  };

  it('describes a forbidden step', () => {
    expect(messageOf('pending', 'checked_in')).toBe(
      'Cannot change status from pending to checked in',
    );
  });

  it('says a final request is closed', () => {
    expect(messageOf('checked_out', 'pending')).toBe(
      'This request is closed (checked out) and can no longer change',
    );
  });
});
