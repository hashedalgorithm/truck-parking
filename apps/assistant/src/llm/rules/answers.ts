import type { ParkingRequest, ParkingRequestStatus } from '@truck-parking/shared';
import { EXAMPLE_PROMPTS } from './intent';

export type Answer = { message: string; requestIds: string[]; examples?: string[] };

const humanize = (value: string) => value.replace(/_/g, ' ');

export const VERBS: Record<ParkingRequestStatus, string> = {
  pending: 'reset',
  approved: 'approve',
  rejected: 'reject',
  checked_in: 'check in',
  checked_out: 'check out',
};
const MAX_LISTED = 5;

const describe = (r: ParkingRequest) => `${r.driverName} (${r.licensePlate}, ${r.truckType})`;

function listed(requests: ParkingRequest[]): string {
  const names = requests.slice(0, MAX_LISTED).map(describe).join(', ');
  const rest = requests.length - MAX_LISTED;
  return rest > 0 ? `${names} and ${rest} more` : names;
}

const idsOf = (requests: ParkingRequest[]) => requests.map((r) => r.id);

export function listAnswer(
  requests: ParkingRequest[],
  filters: { status?: ParkingRequestStatus; truckType?: string },
): Answer {
  const label = [
    filters.status && humanize(filters.status),
    filters.truckType && `${filters.truckType}`,
  ]
    .filter(Boolean)
    .join(' ');
  if (requests.length === 0) {
    return { message: `No ${label ? `${label} ` : ''}requests found.`, requestIds: [] };
  }
  const noun = requests.length === 1 ? 'request' : 'requests';
  return {
    message: `${requests.length} ${label ? `${label} ` : ''}${noun}: ${listed(requests)}.`,
    requestIds: idsOf(requests),
  };
}

export function tonightAnswer(requests: ParkingRequest[]): Answer {
  if (requests.length === 0) {
    return { message: 'No requests overlap tonight (18:00 to 06:00).', requestIds: [] };
  }
  return {
    message: `${requests.length} ${requests.length === 1 ? 'request is' : 'requests are'} scheduled tonight (18:00 to 06:00): ${listed(requests)}.`,
    requestIds: idsOf(requests),
  };
}

export function unusualAnswer(
  unusual: { request: ParkingRequest; durationHours: number; reason: string }[],
): Answer {
  if (unusual.length === 0) return { message: 'No unusually long requests found.', requestIds: [] };
  const lines = unusual
    .slice(0, MAX_LISTED)
    .map(
      (u) => `${describe(u.request)}: ${Math.round(u.durationHours)} h (${u.reason.toLowerCase()})`,
    );
  return {
    message: `${unusual.length} unusually long ${unusual.length === 1 ? 'request' : 'requests'}: ${lines.join('; ')}.`,
    requestIds: unusual.map((u) => u.request.id),
  };
}

export const helpAnswer = (): Answer => ({
  message: "I can't answer that yet. Try one of these questions.",
  requestIds: [],
  examples: EXAMPLE_PROMPTS,
});

export const clarifyAnswer = (verb: string, matches: ParkingRequest[]): Answer =>
  matches.length === 0
    ? {
        message: `Which request should I ${verb}? Mention the driver's name, license plate or request id.`,
        requestIds: [],
        examples: ['Approve Anna Schmidt', 'Reject the request for B-TR 1234'],
      }
    : {
        message: `Several requests match: ${listed(matches)}. Please say which one (name, license plate or id).`,
        requestIds: idsOf(matches),
      };

export function suggestionAnswer(
  request: ParkingRequest,
  status: ParkingRequestStatus,
  outcome: { valid: boolean; problem?: string; spotLabel?: string },
): Answer {
  if (!outcome.valid) {
    return {
      message: `I can't ${VERBS[status]} that: ${outcome.problem ?? 'not possible'}.`,
      requestIds: [request.id],
    };
  }
  const spot = outcome.spotLabel ? ` to spot ${outcome.spotLabel}` : '';
  return {
    message: `I suggest changing ${describe(request)} from ${humanize(request.status)} to ${humanize(status)}${spot}. Please confirm to apply it.`,
    requestIds: [request.id],
  };
}

export const noSpotAnswer = (request: ParkingRequest): Answer => ({
  message: `No parking spot is free for ${describe(request)} during the requested time, so I can't suggest approving it.`,
  requestIds: [request.id],
});

export function knowledgeAnswer(results: { heading: string; text: string }[]): Answer {
  const top = results[0];
  if (!top) return helpAnswer();
  const plain = top.text
    .replace(/^#+ .*$/m, '')
    .replace(/[|*`#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return { message: `${top.heading}: ${plain.slice(0, 400)}`, requestIds: [] };
}
