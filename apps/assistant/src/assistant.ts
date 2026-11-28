import type { AssistantChatResponse, AssistantMessage } from '@truck-parking/shared';
import type { ApiClient } from './api/client';
import { runAgent } from './agent/agent';
import { buildSystemPrompt } from './agent/prompt';
import type { Skill } from './agent/skills';
import type { Config } from './config';
import type { LlmProvider } from './llm/types';
import { createMcpServer } from './mcp/server';
import { connectToolClient } from './mcp/tool-client';
import type { KnowledgeDoc } from './rag/loader';
import type { Retriever } from './rag/retriever';

export type AssistantDeps = {
  config: Config;
  llm: LlmProvider;
  api: ApiClient;
  retriever: Retriever | undefined;
  docs: KnowledgeDoc[];
  skills: Skill[];
  basePrompt: string;
  now?: () => Date;
};

export type Assistant = { chat(messages: AssistantMessage[]): Promise<AssistantChatResponse> };

export function createAssistant(deps: AssistantDeps): Assistant {
  const now = deps.now ?? (() => new Date());
  return {
    async chat(messages) {
      const server = createMcpServer({
        api: deps.api,
        retriever: deps.retriever,
        docs: deps.docs,
        now,
        unusualMinHours: deps.config.UNUSUAL_MIN_HOURS,
        ragTopK: deps.config.RAG_TOP_K,
      });
      const tools = await connectToolClient(server);
      try {
        return await runAgent(messages, {
          llm: deps.llm,
          tools,
          systemPrompt: buildSystemPrompt(deps.basePrompt, deps.skills, now()),
          maxIterations: deps.config.MAX_AGENT_ITERATIONS,
        });
      } finally {
        await tools.close();
      }
    },
  };
}
