export type TimeWindow = { from: string; until: string };

export type SpotReservation = TimeWindow & {
  id: string;
  spotId: string;
  requestId: string;
};

// Half-open [from, until): back-to-back windows do not conflict.
export function overlaps(a: TimeWindow, b: TimeWindow): boolean {
  return Date.parse(a.from) < Date.parse(b.until) && Date.parse(b.from) < Date.parse(a.until);
}

export function isSpotFree(
  reservations: SpotReservation[],
  spotId: string,
  window: TimeWindow,
  ignoreRequestId?: string,
): boolean {
  return !reservations.some(
    (r) => r.spotId === spotId && r.requestId !== ignoreRequestId && overlaps(r, window),
  );
}
