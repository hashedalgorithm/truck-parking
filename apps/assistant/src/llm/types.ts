export type ToolCall = { name: string; arguments: Record<string, unknown> };

export type ToolSpec = {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
};

export type LlmMessage =
  | { role: 'system' | 'user'; content: string }
  | { role: 'assistant'; content: string; toolCalls?: ToolCall[] }
  | { role: 'tool'; content: string; toolName: string };

export type LlmReply = { content: string; toolCalls: ToolCall[] };

export type LlmProvider = {
  readonly model: string;
  chat(messages: LlmMessage[], tools: ToolSpec[]): Promise<LlmReply>;
  embed(texts: string[]): Promise<number[][]>;
  isAvailable(): Promise<boolean>;
};

export class LlmUnavailableError extends Error {}

export class LlmResponseError extends Error {}
