import {
  canTransition,
  getAllowedTransitions,
  type AssistantSuggestion,
} from '@truck-parking/shared';
import { z } from 'zod';
import type { ApiClient } from '../api/client';
import { booleanArg, optionalDateTime, optionalText, statusArg, truckTypeArg } from './args';
import {
  findUnusualRequests,
  overlaps,
  requestWindow,
  requestsForTonight,
  tonightWindow,
} from '../domain/windows';
import { IndexNotBuiltError, type Retriever } from '../rag/retriever';

export type ToolDeps = {
  api: ApiClient;
  retriever: Retriever | undefined;
  now: () => Date;
  unusualMinHours: number;
  ragTopK: number;
};

export type ToolDefinition = {
  name: string;
  description: string;
  inputSchema: z.ZodRawShape;
  run: (args: Record<string, unknown>) => Promise<unknown>;
};

const isoDateTime = z.iso.datetime({ offset: true });

function define<Shape extends z.ZodRawShape>(
  name: string,
  description: string,
  inputSchema: Shape,
  run: (args: z.infer<z.ZodObject<Shape>>) => Promise<unknown>,
): ToolDefinition {
  const schema = z.object(inputSchema);
  return { name, description, inputSchema, run: async (args) => run(schema.parse(args)) };
}

const humanize = (status: string) => status.replace(/_/g, ' ');

export function createToolDefinitions(deps: ToolDeps): ToolDefinition[] {
  const { api } = deps;
  return [
    define(
      'list_requests',
      'List parking requests, optionally filtered by status, truck type and a time window (requests overlapping it).',
      {
        status: statusArg.optional(),
        truckType: truckTypeArg.optional(),
        from: optionalDateTime,
        until: optionalDateTime,
      },
      async ({ status, truckType, from, until }) => {
        const window = from && until ? { from: new Date(from), until: new Date(until) } : undefined;
        const requests = (await api.getRequests()).filter(
          (r) =>
            (!status || r.status === status) &&
            (!truckType || r.truckType === truckType) &&
            (!window || overlaps(requestWindow(r), window)),
        );
        return { requests };
      },
    ),
    define(
      'get_request',
      'Get one parking request by id.',
      { id: z.string().min(1) },
      async ({ id }) => {
        const request = await api.getRequest(id);
        return request ? { request } : { found: false };
      },
    ),
    define(
      'list_parking_spots',
      'List parking spots with availability for a time window, optionally for one zone.',
      {
        from: isoDateTime,
        until: isoDateTime,
        zone: optionalText,
        available: booleanArg.optional(),
      },
      async (query) => ({ spots: await api.getSpots(query) }),
    ),
    define(
      'find_unusual_requests',
      'Find requests whose stay is unusually long (computed in code, not by the model).',
      {},
      async () => ({
        unusual: findUnusualRequests(await api.getRequests(), { minHours: deps.unusualMinHours }),
      }),
    ),
    define(
      'requests_for_tonight',
      'Requests whose window overlaps tonight, 18:00 to 06:00 local time (computed in code).',
      {},
      async () => {
        const now = deps.now();
        const night = tonightWindow(now);
        return {
          window: { from: night.from.toISOString(), until: night.until.toISOString() },
          requests: requestsForTonight(await api.getRequests(), now),
        };
      },
    ),
    define(
      'propose_status_update',
      'Validate a status change and return a proposal. It never changes data; the operator applies it in the app after confirming.',
      {
        requestId: z.string().min(1),
        status: statusArg,
        parkingSpotId: optionalText,
        reason: z.string().min(1).max(300),
      },
      async ({ requestId, status, parkingSpotId, reason }) => {
        const request = await api.getRequest(requestId);
        if (!request) return { valid: false, problem: 'Parking request not found' };
        const invalid = (problem: string) => ({
          valid: false,
          currentStatus: request.status,
          problem,
        });
        if (!canTransition(request.status, status)) {
          return invalid(
            getAllowedTransitions(request.status).length === 0
              ? `This request is closed (${humanize(request.status)}) and can no longer change`
              : `Cannot change status from ${humanize(request.status)} to ${humanize(status)}`,
          );
        }
        if (status === 'approved') {
          if (!parkingSpotId) return invalid('A parking spot is required to approve a request');
          const spots = await api.getSpots({
            from: request.requestedFrom,
            until: request.requestedUntil,
          });
          const spot = spots.find((s) => s.id === parkingSpotId);
          if (!spot) return invalid('Parking spot not found');
          if (!spot.available) {
            return invalid(`Spot ${spot.label} is already reserved for part of this time window`);
          }
        }
        const proposal: AssistantSuggestion = {
          requestId,
          status,
          ...(status === 'approved' && parkingSpotId && { parkingSpotId }),
          reason,
        };
        return { valid: true, currentStatus: request.status, proposal };
      },
    ),
    define(
      'search_knowledge',
      'Search the parking rules knowledge base (status rules, spot reservation rules, glossary, FAQ).',
      { query: z.string().min(2).max(300) },
      async ({ query }) => {
        const notBuilt = {
          results: [],
          note: 'The knowledge index is not built. Run the index script.',
        };
        if (!deps.retriever) return notBuilt;
        try {
          return { results: await deps.retriever.search(query, deps.ragTopK) };
        } catch (error) {
          if (error instanceof IndexNotBuiltError) return notBuilt;
          throw error;
        }
      },
    ),
  ];
}
