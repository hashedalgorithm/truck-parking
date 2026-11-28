import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { AgentOutputError } from './agent/errors';
import type { Assistant } from './assistant';
import { createHttpServer } from './http';
import { LlmUnavailableError } from './llm/types';
import { request } from './test-support';

let server: Server | undefined;
let statusCalls = 0;

async function start(chat: Assistant['chat'], ollamaUp = true, modelPresent = ollamaUp) {
  server = createHttpServer({
    config: { allowedOrigins: ['http://localhost:8081'] },
    llm: {
      model: 'test-model',
      status: async () => {
        statusCalls += 1;
        return { available: ollamaUp, modelPresent };
      },
    },
    api: { isReachable: async () => true },
    assistant: { chat },
  });
  await new Promise<void>((resolve) => server?.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return (path: string, init?: RequestInit) => fetch(`http://127.0.0.1:${port}${path}`, init);
}

const post = (body: unknown) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

const validBody = { messages: [{ role: 'user', content: 'Which requests are pending?' }] };

afterEach(() => {
  statusCalls = 0;
  server?.close();
  server = undefined;
});

describe('POST /chat', () => {
  it('returns the assistant response', async () => {
    const reply = { message: 'Hi', requests: [request({ id: 'r1' })] };
    const call = await start(async () => reply);
    const response = await call('/chat', post(validBody));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(reply);
  });

  it.each([
    ['malformed JSON', '{oops'],
    ['no messages', { messages: [] }],
    ['last message from the assistant', { messages: [{ role: 'assistant', content: 'hi' }] }],
    ['overlong content', { messages: [{ role: 'user', content: 'x'.repeat(1001) }] }],
    ['wrong role', { messages: [{ role: 'system', content: 'hi' }] }],
  ])('rejects %s with 400', async (_name, body) => {
    const call = await start(async () => ({ message: 'x', requests: [] }));
    const response = await call('/chat', post(body));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 503 with a UI-ready message when Ollama is unreachable', async () => {
    const call = await start(async () => {
      throw new LlmUnavailableError('down');
    });
    const response = await call('/chat', post(validBody));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      code: 'ASSISTANT_UNAVAILABLE',
      message: 'The assistant model is not available. Start Ollama and pull test-model.',
    });
  });

  it('uses the specific message when the model does not support tools', async () => {
    const call = await start(async () => {
      throw new LlmUnavailableError(
        'no tools',
        'The model test-model does not support tools. Pull a tool-capable model such as llama3.1:8b.',
      );
    });
    const response = await call('/chat', post(validBody));
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      code: 'ASSISTANT_UNAVAILABLE',
      message: expect.stringContaining('does not support tools'),
    });
  });

  it('returns 502 when the model output is unusable', async () => {
    const call = await start(async () => {
      throw new AgentOutputError('bad');
    });
    const response = await call('/chat', post(validBody));
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      code: 'ASSISTANT_BAD_RESPONSE',
      message: "I couldn't understand that, try rephrasing.",
    });
  });

  it('hides unexpected errors behind a 500', async () => {
    const call = await start(async () => {
      throw new Error('secret internals');
    });
    const response = await call('/chat', post(validBody));
    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain('secret');
  });
});

describe('GET /health and CORS', () => {
  it('reports Ollama and API status', async () => {
    const call = await start(async () => ({ message: 'x', requests: [] }), false);
    const response = await call('/health');
    expect(await response.json()).toEqual({
      status: 'degraded',
      ollama: 'down',
      model: 'test-model',
      modelAvailable: false,
      apiReachable: true,
    });
  });

  it('queries the model status once per health check', async () => {
    const call = await start(async () => ({ message: 'x', requests: [] }));
    await call('/health');
    expect(statusCalls).toBe(1);
  });

  it('reports a missing model while Ollama is up', async () => {
    const call = await start(async () => ({ message: 'x', requests: [] }), true, false);
    expect(await (await call('/health')).json()).toMatchObject({
      status: 'degraded',
      ollama: 'up',
      modelAvailable: false,
    });
  });

  it('answers preflight for an allowed origin only', async () => {
    const call = await start(async () => ({ message: 'x', requests: [] }));
    const allowed = await call('/chat', {
      method: 'OPTIONS',
      headers: { Origin: 'http://localhost:8081' },
    });
    expect(allowed.status).toBe(204);
    expect(allowed.headers.get('access-control-allow-origin')).toBe('http://localhost:8081');
    const denied = await call('/chat', {
      method: 'OPTIONS',
      headers: { Origin: 'http://evil.test' },
    });
    expect(denied.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('returns 404 for unknown routes', async () => {
    const call = await start(async () => ({ message: 'x', requests: [] }));
    expect((await call('/nope')).status).toBe(404);
  });
});
