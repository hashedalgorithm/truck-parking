import type { AssistantChatResponse, AssistantMessage } from '@truck-parking/shared';
import type { LlmMessage, LlmProvider } from '../llm/types';
import type { ToolClient } from '../mcp/tool-client';
import { AgentOutputError } from './errors';
import { createEvidence } from './evidence';
import { requestedStatuses } from './intent';
import { NUDGE_PROMPT, REPAIR_PROMPT, extractAnswer } from './output';
import {
  EXAMPLE_QUESTIONS,
  CAPABILITIES_MESSAGE,
  GREETING_MESSAGE,
  LOOKUP_FAILED_MESSAGE,
  NO_WRITE_MESSAGE,
  REFUSAL_MESSAGE,
  classifyScope,
  looksOnTopic,
} from './scope';

export type AgentOptions = {
  llm: LlmProvider;
  tools: ToolClient;
  systemPrompt: string;
  maxIterations: number;
};

const MAX_NUDGES = 1;
const MAX_TOOL_CALLS_PER_TURN = 4;
const MAX_TOOL_OUTPUT_CHARS = 12_000;

const wrapToolData = (data: string) =>
  `<tool_data>${data.slice(0, MAX_TOOL_OUTPUT_CHARS)}</tool_data>`;

const lastUserText = (history: AssistantMessage[]) =>
  [...history].reverse().find((m) => m.role === 'user')?.content ?? '';

export async function runAgent(
  history: AssistantMessage[],
  { llm, tools, systemPrompt, maxIterations }: AgentOptions,
): Promise<AssistantChatResponse> {
  const question = lastUserText(history);
  const scope = classifyScope(question);
  if (scope !== 'in_scope') {
    const message =
      scope === 'greeting'
        ? GREETING_MESSAGE
        : scope === 'capabilities'
          ? CAPABILITIES_MESSAGE
          : scope === 'write_request'
            ? NO_WRITE_MESSAGE
            : REFUSAL_MESSAGE;
    return { message, requests: [], examples: EXAMPLE_QUESTIONS };
  }
  const specs = await tools.listTools();
  const allowed = new Set(specs.map((s) => s.name));
  const evidence = createEvidence(requestedStatuses(question));
  let toolCallsMade = 0;
  let nudges = 0;
  const messages: LlmMessage[] = [{ role: 'system', content: systemPrompt }, ...history];

  async function execute(name: string, args: Record<string, unknown>): Promise<string> {
    if (!allowed.has(name)) return `Unknown tool '${name}'.`;
    try {
      const result = await tools.callTool(name, args);
      if (!evidence.record(name, args, result)) {
        return 'Tool error: the operator did not ask for this status change, so nothing was proposed.';
      }
      return wrapToolData(JSON.stringify(result).replace(/</g, '\\u003c'));
    } catch (error) {
      return `Tool error: ${error instanceof Error ? error.message : 'failed'}`;
    }
  }

  const finish = (content: string): AssistantChatResponse | undefined => {
    const message = extractAnswer(content);
    if (!message) return undefined;
    const suggestion = evidence.suggestion();
    if (toolCallsMade === 0) {
      // No tool evidence: the model answered from memory, so the answer is not trusted.
      const fallback = looksOnTopic(question) ? LOOKUP_FAILED_MESSAGE : REFUSAL_MESSAGE;
      return { message: fallback, requests: [], examples: EXAMPLE_QUESTIONS };
    }
    return {
      message,
      requests: evidence.requests(),
      ...(suggestion && { suggestion }),
    };
  };

  for (let i = 0; i < maxIterations; i += 1) {
    const reply = await llm.chat(messages, specs);
    if (reply.toolCalls.length > 0) {
      toolCallsMade += reply.toolCalls.length;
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

    if (toolCallsMade === 0 && nudges < MAX_NUDGES && looksOnTopic(question)) {
      nudges += 1;
      messages.push({ role: 'assistant', content: reply.content });
      messages.push({ role: 'user', content: NUDGE_PROMPT });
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
