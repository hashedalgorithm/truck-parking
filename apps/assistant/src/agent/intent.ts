import type { ParkingRequestStatus } from '@truck-parking/shared';

const VERBS: [RegExp, ParkingRequestStatus][] = [
  [/\bapprove\b/, 'approved'],
  [/\b(?:reject|decline|deny)\b/, 'rejected'],
  [/\bcheck[- ]?in\b/, 'checked_in'],
  [/\b(?:check[- ]?out|checkout)\b/, 'checked_out'],
  [/\b(?:mark|set|move|change)\b[^.?!]*\bapproved\b/, 'approved'],
  [/\b(?:mark|set|move|change)\b[^.?!]*\brejected\b/, 'rejected'],
  [/\b(?:mark|set|move|change)\b[^.?!]*\bchecked[- ]?in\b/, 'checked_in'],
  [/\b(?:mark|set|move|change)\b[^.?!]*\bchecked[- ]?out\b/, 'checked_out'],
];

const NEGATION =
  /\b(?:do not|don't|dont|never|not|cannot|can't|cant)\b(?:\s+\w+){0,2}\s+(?:approve|reject|decline|deny|check[- ]?in|check[- ]?out|checkout)\b/;

const normalize = (text: string) => text.toLowerCase().replace(/[‘’ʼ]/g, "'");

// Statuses the operator explicitly asked for; a proposal outside this set is never offered.
export function requestedStatuses(question: string): Set<ParkingRequestStatus> {
  const text = normalize(question);
  if (NEGATION.test(text)) return new Set();
  return new Set(VERBS.filter(([pattern]) => pattern.test(text)).map(([, status]) => status));
}
