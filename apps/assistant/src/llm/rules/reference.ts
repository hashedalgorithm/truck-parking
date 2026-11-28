import type { ParkingRequest } from '@truck-parking/shared';

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const KEYWORDS = new Set([
  'approve',
  'reject',
  'decline',
  'deny',
  'check',
  'request',
  'requests',
  'spot',
  'zone',
  'plate',
  'license',
  'driver',
  'truck',
  'please',
  'parking',
  'the',
  'for',
  'with',
  'pending',
  'approved',
  'rejected',
  'tonight',
  'show',
  'find',
]);

const words = (text: string) =>
  (text.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []).filter((w) => !KEYWORDS.has(w));

function score(request: ParkingRequest, question: string): number {
  const flat = normalize(question);
  const questionWords = new Set(words(question));
  let total = 0;
  if (question.toLowerCase().includes(request.id.toLowerCase())) total += 4;
  if (
    normalize(request.licensePlate).length >= 3 &&
    flat.includes(normalize(request.licensePlate))
  ) {
    total += 4;
  }
  const nameWords = words(request.driverName);
  const hits = nameWords.filter((w) => questionWords.has(w)).length;
  if (hits > 0) total += hits === nameWords.length ? 3 : 1;
  return total;
}

// Only id, plate and driver name are matched; notes are never used.
export function matchRequests(requests: ParkingRequest[], question: string): ParkingRequest[] {
  const scored = requests
    .map((request) => ({ request, value: score(request, question) }))
    .filter((entry) => entry.value > 0);
  const best = Math.max(0, ...scored.map((entry) => entry.value));
  return scored.filter((entry) => entry.value === best).map((entry) => entry.request);
}
