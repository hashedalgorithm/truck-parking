import { z } from 'zod';
import { extractTextToolCalls } from './text-tool-calls';
import { DEFAULT_OLLAMA_MODEL, type Config } from '../config';
import {
  LlmResponseError,
  LlmUnavailableError,
  type LlmMessage,
  type LlmProvider,
  type LlmReply,
  type ToolSpec,
} from './types';

const chatResponseSchema = z.object({
  message: z.object({
    content: z.string().default(''),
    tool_calls: z
      .array(z.object({ function: z.object({ name: z.string(), arguments: z.unknown() }) }))
      .optional(),
  }),
});

const embedResponseSchema = z.object({ embeddings: z.array(z.array(z.number())) });

const tagsResponseSchema = z.object({ models: z.array(z.object({ name: z.string() })) });

const parseArguments = (value: unknown) => {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const argumentsSchema = z.preprocess(parseArguments, z.record(z.string(), z.unknown()));

function toWireMessage(message: LlmMessage) {
  if (message.role === 'tool') {
    return { role: 'tool', content: message.content, tool_name: message.toolName };
  }
  if (message.role === 'assistant' && message.toolCalls?.length) {
    return {
      role: 'assistant',
      content: message.content,
      tool_calls: message.toolCalls.map((c) => ({
        function: { name: c.name, arguments: c.arguments },
      })),
    };
  }
  return { role: message.role, content: message.content };
}

export function createOllamaProvider(
  config: Pick<
    Config,
    'OLLAMA_BASE_URL' | 'OLLAMA_MODEL' | 'OLLAMA_EMBED_MODEL' | 'OLLAMA_THINK' | 'LLM_TIMEOUT_MS'
  >,
  fetchImpl: typeof fetch = fetch,
): LlmProvider {
  const base = config.OLLAMA_BASE_URL.replace(/\/+$/, '');

  async function post(path: string, body: unknown, model: string): Promise<unknown> {
    let response: Response;
    try {
      response = await fetchImpl(`${base}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(config.LLM_TIMEOUT_MS),
      });
    } catch {
      throw new LlmUnavailableError(`Ollama is not reachable at ${base}`);
    }
    if (response.status === 404) throw new LlmUnavailableError(`Model '${model}' is not pulled`);
    if (
      response.status === 400 &&
      (await response.clone().text()).includes('does not support tools')
    ) {
      throw new LlmUnavailableError(
        `Model '${model}' does not support tools`,
        `The model ${model} does not support tools. Pull a tool-capable model such as ${DEFAULT_OLLAMA_MODEL}.`,
      );
    }
    if (!response.ok) throw new LlmResponseError(`Ollama returned ${response.status}`);
    try {
      return await response.json();
    } catch {
      throw new LlmResponseError('Ollama returned a non-JSON response');
    }
  }

  async function listModels(): Promise<string[] | undefined> {
    try {
      const response = await fetchImpl(`${base}/api/tags`, { signal: AbortSignal.timeout(3000) });
      if (!response.ok) return undefined;
      const parsed = tagsResponseSchema.safeParse(await response.json());
      return parsed.success ? parsed.data.models.map((m) => m.name) : undefined;
    } catch {
      return undefined;
    }
  }

  return {
    model: config.OLLAMA_MODEL,
    embedModel: config.OLLAMA_EMBED_MODEL,

    async chat(messages, tools: ToolSpec[]): Promise<LlmReply> {
      const raw = await post(
        '/api/chat',
        {
          model: config.OLLAMA_MODEL,
          stream: false,
          think: config.OLLAMA_THINK,
          messages: messages.map(toWireMessage),
          tools: tools.map((t) => ({
            type: 'function',
            function: { name: t.name, description: t.description, parameters: t.parameters },
          })),
        },
        config.OLLAMA_MODEL,
      );
      const parsed = chatResponseSchema.safeParse(raw);
      if (!parsed.success) throw new LlmResponseError('Unexpected Ollama chat response');
      const toolCalls = (parsed.data.message.tool_calls ?? []).flatMap((call) => {
        const args = argumentsSchema.safeParse(call.function.arguments ?? {});
        return args.success ? [{ name: call.function.name, arguments: args.data }] : [];
      });
      if (toolCalls.length === 0) {
        const textCalls = extractTextToolCalls(
          parsed.data.message.content,
          tools.map((t) => t.name),
        );
        if (textCalls.length > 0) return { content: '', toolCalls: textCalls };
      }
      return { content: parsed.data.message.content, toolCalls };
    },

    async embed(texts) {
      const raw = await post(
        '/api/embed',
        { model: config.OLLAMA_EMBED_MODEL, input: texts },
        config.OLLAMA_EMBED_MODEL,
      );
      const parsed = embedResponseSchema.safeParse(raw);
      if (!parsed.success || parsed.data.embeddings.length !== texts.length) {
        throw new LlmResponseError('Unexpected Ollama embed response');
      }
      return parsed.data.embeddings;
    },

    async status() {
      const names = await listModels();
      return {
        available: names !== undefined,
        modelPresent:
          names?.some((n) => n === config.OLLAMA_MODEL || n === `${config.OLLAMA_MODEL}:latest`) ??
          false,
      };
    },
  };
}
