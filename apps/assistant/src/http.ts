import type { ApiError, AssistantChatRequest, AssistantHealth } from '@truck-parking/shared';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { z } from 'zod';
import { ApiUnavailableError, type ApiClient } from './api/client';
import { AgentOutputError } from './agent/errors';
import type { Assistant } from './assistant';
import type { Config } from './config';
import { LlmResponseError, LlmUnavailableError, type LlmProvider } from './llm/types';

export type HttpDeps = {
  config: Pick<Config, 'allowedOrigins'>;
  llm: Pick<LlmProvider, 'model' | 'isAvailable' | 'hasModel'>;
  api: Pick<ApiClient, 'isReachable'>;
  assistant: Assistant;
  log?: (message: string, error: unknown) => void;
};

const MAX_BODY_BYTES = 64 * 1024;

const chatRequestSchema: z.ZodType<AssistantChatRequest> = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(1000),
      }),
    )
    .min(1)
    .max(20)
    .refine((m) => m.at(-1)?.role === 'user'),
});

class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiError,
  ) {
    super(body.message);
  }
}

const INVALID_CHAT =
  'Send 1 to 20 messages of up to 1000 characters each, ending with a user message';

function readBody(request: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    request.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(
          new HttpError(400, { code: 'VALIDATION_ERROR', message: 'Request body is too large' }),
        );
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(
          new HttpError(400, {
            code: 'VALIDATION_ERROR',
            message: 'Request body must be valid JSON',
          }),
        );
      }
    });
    request.on('error', reject);
  });
}

function toHttpError(error: unknown, model: string): HttpError {
  if (error instanceof HttpError) return error;
  if (error instanceof LlmUnavailableError) {
    return new HttpError(503, {
      code: 'ASSISTANT_UNAVAILABLE',
      message:
        error.userMessage ??
        `The assistant model is not available. Start Ollama and pull ${model}.`,
    });
  }
  if (error instanceof ApiUnavailableError) {
    return new HttpError(503, {
      code: 'ASSISTANT_UNAVAILABLE',
      message: 'The parking API is not reachable. Start the API and try again.',
    });
  }
  if (error instanceof AgentOutputError || error instanceof LlmResponseError) {
    return new HttpError(502, {
      code: 'ASSISTANT_BAD_RESPONSE',
      message: "I couldn't understand that, try rephrasing.",
    });
  }
  return new HttpError(500, {
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong. Please try again.',
  });
}

export function createHttpServer(deps: HttpDeps): Server {
  const send = (response: ServerResponse, status: number, body?: unknown) => {
    response.statusCode = status;
    if (body === undefined) return response.end();
    response.setHeader('Content-Type', 'application/json');
    return response.end(JSON.stringify(body));
  };

  async function route(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname;
    if (request.method === 'GET' && path === '/health') {
      const [ollama, modelAvailable, apiReachable] = await Promise.all([
        deps.llm.isAvailable(),
        deps.llm.hasModel(),
        deps.api.isReachable(),
      ]);
      const health: AssistantHealth & { modelAvailable: boolean } = {
        status: ollama && modelAvailable && apiReachable ? 'ok' : 'degraded',
        ollama: ollama ? 'up' : 'down',
        model: deps.llm.model,
        modelAvailable,
        apiReachable,
      };
      send(response, 200, health);
      return;
    }
    if (request.method === 'POST' && path === '/chat') {
      const parsed = chatRequestSchema.safeParse(await readBody(request));
      if (!parsed.success) {
        throw new HttpError(400, { code: 'VALIDATION_ERROR', message: INVALID_CHAT });
      }
      send(response, 200, await deps.assistant.chat(parsed.data.messages));
      return;
    }
    throw new HttpError(404, { code: 'NOT_FOUND', message: 'Endpoint not found' });
  }

  return createServer((request, response) => {
    const origin = request.headers.origin;
    if (origin && deps.config.allowedOrigins.includes(origin)) {
      response.setHeader('Access-Control-Allow-Origin', origin);
      response.setHeader('Vary', 'Origin');
      response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (request.method === 'OPTIONS') {
      send(response, 204);
      return;
    }
    route(request, response).catch((error: unknown) => {
      const httpError = toHttpError(error, deps.llm.model);
      if (httpError.status === 500) deps.log?.('Assistant request failed', error);
      send(response, httpError.status, httpError.body);
    });
  });
}
