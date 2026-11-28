import type { ParkingRequestStatus, TruckType } from '@truck-parking/shared';

export type ActionStatus = Exclude<ParkingRequestStatus, 'pending'>;

export type Intent =
  | { kind: 'suggest'; status: ActionStatus }
  | { kind: 'negated' }
  | { kind: 'tonight' }
  | { kind: 'unusual' }
  | { kind: 'knowledge' }
  | { kind: 'list'; status?: ParkingRequestStatus; truckType?: TruckType }
  | { kind: 'help' };

const ACTIONS: [RegExp, ActionStatus][] = [
  [/\bapprove\b/, 'approved'],
  [/\b(reject|decline|deny)\b/, 'rejected'],
  [/\bcheck[- ]?in\b/, 'checked_in'],
  [/\b(check[- ]?out|checkout)\b/, 'checked_out'],
];

const STATUSES: [RegExp, ParkingRequestStatus][] = [
  [/\bpending\b|\bwaiting\b|\bopen\b/, 'pending'],
  [/\bapproved\b/, 'approved'],
  [/\brejected\b|\bdeclined\b/, 'rejected'],
  [/\bchecked[- _]?in\b|\bon site\b/, 'checked_in'],
  [/\bchecked[- _]?out\b|\bleft\b/, 'checked_out'],
];

const TRUCKS: [RegExp, TruckType][] = [
  [/\bsolos?\b/, 'solo'],
  [/\bsemis?\b/, 'semi'],
  [/\btankers?\b/, 'tanker'],
];

const NEGATED_ACTION =
  /\b(?:do not|don't|dont|never|not|cannot|can't|cant)\b(?:\s+\w+){0,2}\s+(?:approve|reject|decline|deny|check[- ]?in|check[- ]?out|checkout)\b/;

const REQUEST_NOUN = /\b(requests?|bookings?|reservations?|trucks?|drivers?)\b/;

const first = <T>(table: [RegExp, T][], text: string): T | undefined =>
  table.find(([pattern]) => pattern.test(text))?.[1];

export function parseIntent(question: string): Intent {
  const text = question.toLowerCase().replace(/[\u2018\u2019\u02bc]/g, "'");
  const action = first(ACTIONS, text);
  if (action && NEGATED_ACTION.test(text)) return { kind: 'negated' };
  if (action) return { kind: 'suggest', status: action };
  if (/tonight|overnight|this night/.test(text)) return { kind: 'tonight' };
  if (/unusual|too long|excessive|longest|long stay|long request|overstay|lengthy/.test(text)) {
    return { kind: 'unusual' };
  }
  if (/\b(rules?|explain|allowed|how do|how does|why can|why is|what does)\b/.test(text)) {
    return { kind: 'knowledge' };
  }
  const status = first(STATUSES, text);
  const truckType = first(TRUCKS, text);
  if (status || truckType || REQUEST_NOUN.test(text)) {
    return { kind: 'list', status, truckType };
  }
  return { kind: 'help' };
}

export const EXAMPLE_PROMPTS = [
  'Which requests are pending?',
  'Show me all approved tankers',
  'Which requests are scheduled for tonight?',
  'Are there any unusually long requests?',
  'Approve Anna Schmidt',
  'Reject the request for B-TR 1234',
];
