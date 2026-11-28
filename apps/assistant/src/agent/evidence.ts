import {
  PARKING_REQUEST_STATUSES,
  canTransition,
  type AssistantSuggestion,
  type ParkingRequest,
} from '@truck-parking/shared';
import { z } from 'zod';
import { parkingRequestSchema } from '../api/schemas';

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
  record(toolName: string, result: unknown): void;
  requestsById(ids: string[]): ParkingRequest[];
  suggestion(): AssistantSuggestion | undefined;
};

export function createEvidence(): Evidence {
  const seen = new Map<string, ParkingRequest>();
  let lastProposal: Proposal | undefined;

  return {
    record(toolName, result) {
      const data = requestsResultSchema.safeParse(result);
      if (data.success) {
        const found = [
          ...(data.data.requests ?? []),
          ...(data.data.request ? [data.data.request] : []),
          ...(data.data.unusual ?? []).map((u) => u.request),
        ];
        found.forEach((r) => seen.set(r.id, r));
      }
      if (toolName === 'propose_status_update') {
        const proposal = proposalResultSchema.safeParse(result);
        lastProposal = proposal.success ? proposal.data : lastProposal;
      }
    },

    requestsById(ids) {
      const unique = [...new Set(ids)];
      return unique.flatMap((id) => {
        const request = seen.get(id);
        return request ? [request] : [];
      });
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
