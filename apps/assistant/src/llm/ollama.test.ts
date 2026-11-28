import { describe, expect, it, vi } from 'vitest';
import { createOllamaProvider } from './ollama';
import { LlmResponseError, LlmUnavailableError } from './types';

const config = {
  OLLAMA_BASE_URL: 'http://ollama.test',
  OLLAMA_MODEL: 'm',
  OLLAMA_EMBED_MODEL: 'e',
  OLLAMA_THINK: false,
  LLM_TIMEOUT_MS: 1000,
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('Ollama provider', () => {
  it('sends tools and parses tool calls', async () => {
    const fetchMock = vi.fn(async () =>
      json({
        message: {
          content: '',
          tool_calls: [{ function: { name: 'list_requests', arguments: { status: 'pending' } } }],
        },
      }),
    );
    const llm = createOllamaProvider(config, fetchMock);
    const reply = await llm.chat(
      [{ role: 'user', content: 'pending?' }],
      [{ name: 'list_requests', description: 'd', parameters: { type: 'object' } }],
    );
    expect(reply.toolCalls).toEqual([{ name: 'list_requests', arguments: { status: 'pending' } }]);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('http://ollama.test/api/chat');
    expect(JSON.parse(String(init.body))).toMatchObject({
      model: 'm',
      stream: false,
      tools: [{ type: 'function', function: { name: 'list_requests' } }],
    });
  });

  it('accepts tool-call arguments sent as a JSON string', async () => {
    const llm = createOllamaProvider(config, async () =>
      json({
        message: {
          content: '',
          tool_calls: [{ function: { name: 'list_requests', arguments: '{"status":"pending"}' } }],
        },
      }),
    );
    const reply = await llm.chat([], []);
    expect(reply.toolCalls).toEqual([{ name: 'list_requests', arguments: { status: 'pending' } }]);
  });

  it('turns a tool call written as text into a real tool call', async () => {
    const llm = createOllamaProvider(config, async () =>
      json({ message: { content: '<tool_code>list_requests{}</tool_code>' } }),
    );
    const reply = await llm.chat(
      [],
      [{ name: 'list_requests', description: 'd', parameters: { type: 'object' } }],
    );
    expect(reply).toEqual({ content: '', toolCalls: [{ name: 'list_requests', arguments: {} }] });
  });

  it('returns embeddings', async () => {
    const llm = createOllamaProvider(config, async () =>
      json({
        embeddings: [
          [1, 2],
          [3, 4],
        ],
      }),
    );
    expect(await llm.embed(['a', 'b'])).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });

  it('maps a connection failure to LlmUnavailableError', async () => {
    const llm = createOllamaProvider(config, async () => {
      throw new TypeError('fetch failed');
    });
    await expect(llm.chat([], [])).rejects.toThrow(LlmUnavailableError);
    await expect(llm.status()).resolves.toEqual({ available: false, modelPresent: false });
  });

  it('maps a missing model (404) to LlmUnavailableError', async () => {
    const llm = createOllamaProvider(config, async () => json({ error: 'not found' }, 404));
    await expect(llm.chat([], [])).rejects.toThrow(LlmUnavailableError);
  });

  it('maps a does-not-support-tools 400 to a model-specific message', async () => {
    const llm = createOllamaProvider(config, async () =>
      json({ error: 'registry.ollama.ai/library/m does not support tools' }, 400),
    );
    await expect(llm.chat([], [])).rejects.toMatchObject({
      userMessage: expect.stringContaining('The model m does not support tools'),
    });
  });

  it('checks whether the configured model is pulled', async () => {
    const tags = (names: string[]) => async () => json({ models: names.map((name) => ({ name })) });
    const status = (names: string[]) => createOllamaProvider(config, tags(names)).status();
    expect(await status(['m:latest'])).toEqual({ available: true, modelPresent: true });
    expect(await status(['other'])).toEqual({ available: true, modelPresent: false });
  });

  it('rejects malformed responses', async () => {
    const llm = createOllamaProvider(config, async () => json({ nope: true }));
    await expect(llm.chat([], [])).rejects.toThrow(LlmResponseError);
    await expect(llm.embed(['a'])).rejects.toThrow(LlmResponseError);
  });
});
