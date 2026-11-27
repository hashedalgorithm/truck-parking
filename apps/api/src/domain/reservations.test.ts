import { describe, expect, it } from 'vitest';
import { isSpotFree, overlaps, type SpotReservation } from './reservations';

const slot = { from: '2026-12-01T10:00:00Z', until: '2026-12-01T12:00:00Z' };

describe('overlaps (half-open)', () => {
  it.each([
    ['identical', '10:00', '12:00', true],
    ['partial overlap at the start', '09:00', '11:00', true],
    ['partial overlap at the end', '11:00', '13:00', true],
    ['contained', '10:30', '11:30', true],
    ['containing', '09:00', '13:00', true],
    ['touching at the end', '12:00', '13:00', false],
    ['touching at the start', '08:00', '10:00', false],
    ['before', '07:00', '08:00', false],
    ['after', '13:00', '14:00', false],
  ])('%s', (_name, from, until, expected) => {
    const other = { from: `2026-12-01T${from}:00Z`, until: `2026-12-01T${until}:00Z` };
    expect(overlaps(slot, other)).toBe(expected);
    expect(overlaps(other, slot)).toBe(expected);
  });

  it('compares instants across offsets', () => {
    expect(
      overlaps(slot, { from: '2026-12-01T12:00:00+02:00', until: '2026-12-01T13:00:00+02:00' }),
    ).toBe(true);
  });
});

describe('isSpotFree', () => {
  const reservation: SpotReservation = {
    id: 'reservation_1',
    spotId: 'spot_a01',
    requestId: 'r1',
    ...slot,
  };

  it('is occupied only for the same spot and an overlapping window', () => {
    expect(isSpotFree([reservation], 'spot_a01', slot)).toBe(false);
    expect(isSpotFree([reservation], 'spot_a02', slot)).toBe(true);
    expect(
      isSpotFree([reservation], 'spot_a01', { from: slot.until, until: '2026-12-01T14:00:00Z' }),
    ).toBe(true);
  });

  it('ignores the reservation of the given request', () => {
    expect(isSpotFree([reservation], 'spot_a01', slot, 'r1')).toBe(true);
  });
});
