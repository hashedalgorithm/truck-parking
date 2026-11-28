import type { AssistantChatResponse, AssistantMessage } from '@truck-parking/shared';
import type { ApiClient } from './api/client';
import { runAgent } from './agent/agent';
import { buildSystemPrompt } from './agent/prompt';
import type { Skill } from './agent/skills';
import type { Config } from './config';
import { AgentOutputError } from './agent/errors';
import { LlmResponseError, LlmUnavailableError } from './llm/types';
import type { ActiveProvider, ProviderRouter } from './llm/router';
import { createMcpServer } from './mcp/server';
import { connectToolClient } from './mcp/tool-client';
import type { KnowledgeDoc } from './rag/loader';
import type { Retriever } from './rag/retriever';

export type AssistantDeps = {
  config: Config;
  router: ProviderRouter;
  api: ApiClient;
  vectorRetriever: Retriever | undefined;
  keywordRetriever: Retriever;
  docs: KnowledgeDoc[];
  skills: Skill[];
  basePrompt: string;
  now?: () => Date;
};

export type Assistant = { chat(messages: AssistantMessage[]): Promise<AssistantChatResponse> };

export function createAssistant(deps: AssistantDeps): Assistant {
  const now = deps.now ?? (() => new Date());

  async function answerWith(
    active: ActiveProvider,
    messages: AssistantMessage[],
  ): Promise<AssistantChatResponse> {
    const retriever =
      active.name === 'ollama'
        ? (deps.vectorRetriever ?? deps.keywordRetriever)
        : deps.keywordRetriever;
    const server = createMcpServer({
      api: deps.api,
      retriever,
      docs: deps.docs,
      now,
      unusualMinHours: deps.config.UNUSUAL_MIN_HOURS,
      ragTopK: deps.config.RAG_TOP_K,
    });
    const tools = await connectToolClient(server);
    try {
      const response = await runAgent(messages, {
        llm: active.llm,
        tools,
        systemPrompt: buildSystemPrompt(deps.basePrompt, deps.skills, now()),
        maxIterations: deps.config.MAX_AGENT_ITERATIONS,
      });
      return { ...response, provider: active.name, fallback: active.fallback };
    } finally {
      await tools.close();
    }
  }

  return {
    async chat(messages) {
      const active = await deps.router.resolve();
      try {
        return await answerWith(active, messages);
      } catch (error) {
        const fallback = deps.router.fallback();
        if (active.name !== 'ollama' || !fallback) throw error;
        if (error instanceof LlmUnavailableError) {
          deps.router.markUnavailable();
          return answerWith(fallback, messages);
        }
        if (error instanceof LlmResponseError || error instanceof AgentOutputError) {
          return answerWith(fallback, messages);
        }
        throw error;
      }
    },
  };
}
