import type { ParkingRequest } from '@truck-parking/shared';

export type TimeWindow = { from: Date; until: Date };

const HOUR_MS = 3_600_000;

// Half-open [from, until), same rule as the API.
export const overlaps = (a: TimeWindow, b: TimeWindow) => a.from < b.until && b.from < a.until;

export const requestWindow = (r: ParkingRequest): TimeWindow => ({
  from: new Date(r.requestedFrom),
  until: new Date(r.requestedUntil),
});

export const durationHours = (r: ParkingRequest) => {
  const { from, until } = requestWindow(r);
  return (until.getTime() - from.getTime()) / HOUR_MS;
};

// 18:00 to 06:00 local time around `now`; before 06:00 it is still last evening's night.
export function tonightWindow(now: Date): TimeWindow {
  const from = new Date(now);
  from.setHours(18, 0, 0, 0);
  if (now.getHours() < 6) from.setDate(from.getDate() - 1);
  const until = new Date(from);
  until.setDate(until.getDate() + 1);
  until.setHours(6, 0, 0, 0);
  return { from, until };
}

export const requestsForTonight = (requests: ParkingRequest[], now: Date) => {
  const night = tonightWindow(now);
  return requests.filter((r) => overlaps(requestWindow(r), night));
};

export type UnusualRequest = { request: ParkingRequest; durationHours: number; reason: string };

export function findUnusualRequests(
  requests: ParkingRequest[],
  options: { minHours: number; medianFactor?: number },
): UnusualRequest[] {
  const medianFactor = options.medianFactor ?? 3;
  const durations = requests.map(durationHours).sort((a, b) => a - b);
  const median = durations.length ? (durations[Math.floor((durations.length - 1) / 2)] ?? 0) : 0;
  return requests.flatMap((request) => {
    const hours = durationHours(request);
    if (hours >= options.minHours) {
      return [{ request, durationHours: hours, reason: `Longer than ${options.minHours} hours` }];
    }
    if (durations.length >= 3 && median > 0 && hours > medianFactor * median) {
      return [
        { request, durationHours: hours, reason: `More than ${medianFactor}x the median stay` },
      ];
    }
    return [];
  });
}
