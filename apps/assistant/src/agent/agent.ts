import type { AssistantChatResponse, AssistantMessage } from '@truck-parking/shared';
import type { LlmMessage, LlmProvider } from '../llm/types';
import type { ToolClient } from '../mcp/tool-client';
import { AgentOutputError } from './errors';
import { createEvidence } from './evidence';
import { REPAIR_PROMPT, parseModelOutput } from './output';

export type AgentOptions = {
  llm: LlmProvider;
  tools: ToolClient;
  systemPrompt: string;
  maxIterations: number;
};

const MAX_TOOL_CALLS_PER_TURN = 4;
const MAX_TOOL_OUTPUT_CHARS = 12_000;

const wrapToolData = (data: string) =>
  `<tool_data>${data.slice(0, MAX_TOOL_OUTPUT_CHARS)}</tool_data>`;

export async function runAgent(
  history: AssistantMessage[],
  { llm, tools, systemPrompt, maxIterations }: AgentOptions,
): Promise<AssistantChatResponse> {
  const specs = await tools.listTools();
  const allowed = new Set(specs.map((s) => s.name));
  const evidence = createEvidence();
  const messages: LlmMessage[] = [{ role: 'system', content: systemPrompt }, ...history];

  async function execute(name: string, args: Record<string, unknown>): Promise<string> {
    if (!allowed.has(name)) return `Unknown tool '${name}'.`;
    try {
      const result = await tools.callTool(name, args);
      evidence.record(name, result);
      return wrapToolData(JSON.stringify(result).replace(/</g, '\\u003c'));
    } catch (error) {
      return `Tool error: ${error instanceof Error ? error.message : 'failed'}`;
    }
  }

  const finish = (content: string): AssistantChatResponse | undefined => {
    const output = parseModelOutput(content);
    if (!output) return undefined;
    const suggestion = evidence.suggestion();
    return {
      message: output.message,
      requests: evidence.requestsById(output.requestIds ?? []),
      ...(output.examples?.length && { examples: output.examples }),
      ...(suggestion && { suggestion }),
    };
  };

  for (let i = 0; i < maxIterations; i += 1) {
    const reply = await llm.chat(messages, specs);
    if (reply.toolCalls.length > 0) {
      const calls = reply.toolCalls.slice(0, MAX_TOOL_CALLS_PER_TURN);
      messages.push({ role: 'assistant', content: reply.content, toolCalls: calls });
      for (const call of calls) {
        messages.push({
          role: 'tool',
          toolName: call.name,
          content: await execute(call.name, call.arguments),
        });
      }
      continue;
    }

    const response = finish(reply.content);
    if (response) return response;

    messages.push({ role: 'assistant', content: reply.content });
    messages.push({ role: 'user', content: REPAIR_PROMPT });
    const repaired = finish((await llm.chat(messages, [])).content);
    if (repaired) return repaired;
    throw new AgentOutputError('The model did not return a valid answer');
  }
  throw new AgentOutputError('The agent exceeded its iteration limit');
}
