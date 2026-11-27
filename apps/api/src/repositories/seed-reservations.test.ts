import { describe, expect, it } from 'vitest';
import { overlaps } from '../domain/reservations';
import { seedRequests } from './seed';
import { seedReservations } from './seed-reservations';
import { seedSpots } from './seed-spots';

describe('seed data coherence', () => {
  it('has exactly one matching reservation per approved or checked-in request', () => {
    const holders = seedRequests.filter(
      (r) => r.status === 'approved' || r.status === 'checked_in',
    );
    expect(seedReservations).toHaveLength(holders.length);
    holders.forEach((request) => {
      const matches = seedReservations.filter((r) => r.requestId === request.id);
      expect(matches).toEqual([
        expect.objectContaining({
          spotId: request.parkingSpotId,
          from: request.requestedFrom,
          until: request.requestedUntil,
        }),
      ]);
    });
  });

  it('references existing spots and has no overlapping reservations per spot', () => {
    const spotIds = new Set(seedSpots.map((s) => s.id));
    seedReservations.forEach((r, i) => {
      expect(spotIds.has(r.spotId)).toBe(true);
      seedReservations
        .slice(i + 1)
        .filter((other) => other.spotId === r.spotId)
        .forEach((other) => expect(overlaps(r, other)).toBe(false));
    });
  });
});
