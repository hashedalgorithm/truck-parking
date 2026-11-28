import {
  PARKING_REQUEST_STATUSES,
  canTransition,
  type AssistantSuggestion,
  type ParkingRequest,
  type ParkingRequestStatus,
} from '@truck-parking/shared';
import { z } from 'zod';
import { parkingRequestSchema } from '../api/schemas';

const MAX_REQUESTS = 50;

const requestsResultSchema = z.object({
  requests: z.array(parkingRequestSchema).optional(),
  request: parkingRequestSchema.optional(),
  unusual: z.array(z.object({ request: parkingRequestSchema })).optional(),
});

const proposalResultSchema = z.object({
  valid: z.literal(true),
  currentStatus: z.enum(PARKING_REQUEST_STATUSES),
  proposal: z.object({
    requestId: z.string(),
    status: z.enum(PARKING_REQUEST_STATUSES),
    parkingSpotId: z.string().optional(),
    reason: z.string(),
  }),
});

type Proposal = z.infer<typeof proposalResultSchema>;

// Everything returned to the client is derived from tool results, never from model text.
export type Evidence = {
  // Returns false when a proposal was not requested by the operator and is ignored.
  record(toolName: string, args: Record<string, unknown>, result: unknown): boolean;
  requests(): ParkingRequest[];
  suggestion(): AssistantSuggestion | undefined;
};

export function createEvidence(allowed: Set<ParkingRequestStatus>): Evidence {
  const seen = new Map<string, ParkingRequest>();
  let listing: ParkingRequest[] = [];
  let lastProposal: Proposal | undefined;
  let proposalTarget: string | undefined;

  return {
    record(toolName, args, result) {
      const data = requestsResultSchema.safeParse(result);
      if (data.success) {
        const found = [
          ...(data.data.requests ?? []),
          ...(data.data.request ? [data.data.request] : []),
          ...(data.data.unusual ?? []).map((u) => u.request),
        ];
        found.forEach((r) => seen.set(r.id, r));
        const isListing = data.data.requests ?? data.data.request ?? data.data.unusual;
        if (isListing) listing = found;
      }
      if (toolName === 'propose_status_update') {
        const requested = typeof args.requestId === 'string' ? args.requestId : undefined;
        const proposal = proposalResultSchema.safeParse(result);
        lastProposal = proposal.success ? proposal.data : undefined;
        proposalTarget = lastProposal?.proposal.requestId ?? requested;
        if (lastProposal && !allowed.has(lastProposal.proposal.status)) {
          lastProposal = undefined;
          return false;
        }
      }
      return true;
    },

    requests() {
      // A proposal is about one request; show only that one instead of the lookup listing.
      const target = proposalTarget ? seen.get(proposalTarget) : undefined;
      return (target ? [target] : listing).slice(0, MAX_REQUESTS);
    },

    suggestion() {
      if (!lastProposal) return undefined;
      const { currentStatus, proposal } = lastProposal;
      const known = seen.get(proposal.requestId);
      const stillValid =
        canTransition(currentStatus, proposal.status) &&
        (!known || known.status === currentStatus) &&
        (proposal.status !== 'approved' || Boolean(proposal.parkingSpotId));
      return stillValid ? proposal : undefined;
    },
  };
}
