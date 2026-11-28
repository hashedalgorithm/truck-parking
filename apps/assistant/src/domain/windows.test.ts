import { describe, expect, it } from 'vitest';
import { request } from '../test-support';
import { findUnusualRequests, requestsForTonight, tonightWindow } from './windows';

const local = (iso: string) => new Date(iso);

describe('tonightWindow', () => {
  it('runs from 18:00 today to 06:00 tomorrow in the evening', () => {
    const { from, until } = tonightWindow(local('2026-12-01T20:00:00'));
    expect(from).toEqual(local('2026-12-01T18:00:00'));
    expect(until).toEqual(local('2026-12-02T06:00:00'));
  });

  it('still belongs to last evening in the early morning', () => {
    const { from, until } = tonightWindow(local('2026-12-02T03:00:00'));
    expect(from).toEqual(local('2026-12-01T18:00:00'));
    expect(until).toEqual(local('2026-12-02T06:00:00'));
  });
});

describe('requestsForTonight', () => {
  const now = local('2026-12-01T12:00:00');
  const at = (id: string, from: string, until: string) =>
    request({
      id,
      requestedFrom: local(from).toISOString(),
      requestedUntil: local(until).toISOString(),
    });

  it('keeps overlapping windows and drops touching or distant ones', () => {
    const requests = [
      at('inside', '2026-12-01T20:00:00', '2026-12-01T23:00:00'),
      at('crossing', '2026-12-01T10:00:00', '2026-12-01T19:00:00'),
      at('ends-at-18', '2026-12-01T10:00:00', '2026-12-01T18:00:00'),
      at('starts-at-06', '2026-12-02T06:00:00', '2026-12-02T09:00:00'),
      at('next-week', '2026-12-08T20:00:00', '2026-12-08T23:00:00'),
    ];
    expect(requestsForTonight(requests, now).map((r) => r.id)).toEqual(['inside', 'crossing']);
  });
});

describe('findUnusualRequests', () => {
  const stay = (id: string, hours: number) =>
    request({
      id,
      requestedFrom: '2026-12-01T00:00:00Z',
      requestedUntil: new Date(
        Date.parse('2026-12-01T00:00:00Z') + hours * 3_600_000,
      ).toISOString(),
    });

  it('flags stays above the hour threshold', () => {
    const result = findUnusualRequests([stay('a', 8), stay('b', 72)], { minHours: 48 });
    expect(result.map((u) => u.request.id)).toEqual(['b']);
    expect(result[0]?.durationHours).toBe(72);
  });

  it('flags stays far above the median even below the threshold', () => {
    const requests = [stay('a', 2), stay('b', 2), stay('c', 3), stay('d', 20)];
    const result = findUnusualRequests(requests, { minHours: 48 });
    expect(result.map((u) => u.request.id)).toEqual(['d']);
  });

  it('returns nothing for ordinary stays', () => {
    expect(
      findUnusualRequests([stay('a', 8), stay('b', 10), stay('c', 9)], { minHours: 48 }),
    ).toEqual([]);
  });
});
