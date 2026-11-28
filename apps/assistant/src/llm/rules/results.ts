import { z } from 'zod';
import { parkingRequestSchema, parkingSpotSchema } from '../../api/schemas';
import type { LlmMessage } from '../types';

export type ToolResult = { toolName: string; data: unknown };

const BOUNDARY = /^<tool_data>([\s\S]*)<\/tool_data>$/;

export function toolResultsOfTurn(messages: LlmMessage[]): ToolResult[] {
  const lastUser = messages.map((m) => m.role).lastIndexOf('user');
  return messages.slice(lastUser + 1).flatMap((message) => {
    if (message.role !== 'tool') return [];
    const json = BOUNDARY.exec(message.content)?.[1];
    if (json === undefined) return [{ toolName: message.toolName, data: undefined }];
    try {
      return [{ toolName: message.toolName, data: JSON.parse(json) }];
    } catch {
      return [{ toolName: message.toolName, data: undefined }];
    }
  });
}

export const lastQuestion = (messages: LlmMessage[]): string =>
  [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';

export const latest = (results: ToolResult[], toolName: string): unknown =>
  results.filter((r) => r.toolName === toolName).at(-1)?.data;

export const requestsOf = (data: unknown) =>
  z.object({ requests: z.array(parkingRequestSchema) }).safeParse(data).data?.requests;

export const spotsOf = (data: unknown) =>
  z.object({ spots: z.array(parkingSpotSchema) }).safeParse(data).data?.spots;

export const unusualOf = (data: unknown) =>
  z
    .object({
      unusual: z.array(
        z.object({
          request: parkingRequestSchema,
          durationHours: z.number(),
          reason: z.string(),
        }),
      ),
    })
    .safeParse(data).data?.unusual;

export const proposalOf = (data: unknown) =>
  z
    .object({
      valid: z.boolean(),
      problem: z.string().optional(),
      proposal: z.object({ status: z.string(), parkingSpotId: z.string().optional() }).optional(),
    })
    .safeParse(data).data;

export const knowledgeOf = (data: unknown) =>
  z
    .object({ results: z.array(z.object({ heading: z.string(), text: z.string() })) })
    .safeParse(data).data?.results;
