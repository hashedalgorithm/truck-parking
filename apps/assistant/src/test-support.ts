import type { ParkingRequest, ParkingSpot } from '@truck-parking/shared';
import type { ApiClient } from './api/client';
import type { LlmProvider, LlmReply, LlmMessage } from './llm/types';

export const request = (overrides: Partial<ParkingRequest> & { id: string }): ParkingRequest => ({
  driverName: 'Anna Schmidt',
  licensePlate: 'B-TR 1234',
  truckType: 'solo',
  requestedFrom: '2026-12-01T08:00:00Z',
  requestedUntil: '2026-12-01T16:00:00Z',
  status: 'pending',
  createdAt: '2026-11-27T09:00:00Z',
  ...overrides,
});

export const spot = (id: string, available = true): ParkingSpot => ({
  id,
  label: id.toUpperCase(),
  zone: 'A',
  available,
});

export function fakeApi(requests: ParkingRequest[], spots: ParkingSpot[] = []): ApiClient {
  return {
    getRequests: async () => requests,
    getRequest: async (id) => requests.find((r) => r.id === id),
    getSpots: async (query) =>
      query ? spots.filter((s) => (query.zone ? s.zone === query.zone : true)) : spots,
    isReachable: async () => true,
  };
}

export type ScriptedLlm = LlmProvider & { calls: LlmMessage[][] };

// Replays the given replies in order; an Error entry is thrown instead.
export function scriptedLlm(replies: (LlmReply | Error)[]): ScriptedLlm {
  const queue = [...replies];
  const calls: LlmMessage[][] = [];
  return {
    model: 'test-model',
    embedModel: 'test-embed',
    calls,
    async chat(messages) {
      calls.push(messages.map((m) => ({ ...m })));
      const next = queue.shift();
      if (!next) throw new Error('Script exhausted');
      if (next instanceof Error) throw next;
      return next;
    },
    embed: async (texts) => texts.map(() => [1, 0]),
    isAvailable: async () => true,
    hasModel: async () => true,
  };
}

export const toolCall = (name: string, args: Record<string, unknown> = {}): LlmReply => ({
  content: '',
  toolCalls: [{ name, arguments: args }],
});

export const finalAnswer = (message: string, requestIds: string[] = []): LlmReply => ({
  content: JSON.stringify({ message, requestIds }),
  toolCalls: [],
});
