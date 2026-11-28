import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ToolSpec } from '../llm/types';

export type ToolClient = {
  listTools(): Promise<ToolSpec[]>;
  callTool(name: string, args: Record<string, unknown>): Promise<unknown>;
  close(): Promise<void>;
};

export class ToolError extends Error {}

const textContentSchema = z.array(z.object({ type: z.string(), text: z.string().optional() }));

// The agent talks to the MCP server through a real MCP client over an in-process transport.
export async function connectToolClient(server: McpServer): Promise<ToolClient> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'truck-parking-agent', version: '0.0.0' });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

  return {
    async listTools() {
      const { tools } = await client.listTools();
      return tools.map((tool) => ({
        name: tool.name,
        description: tool.description ?? '',
        parameters: tool.inputSchema,
      }));
    },

    async callTool(name, args) {
      const result = await client.callTool({ name, arguments: args });
      const content = textContentSchema.safeParse(result.content);
      const text = content.success ? (content.data.find((c) => c.type === 'text')?.text ?? '') : '';
      if (result.isError) throw new ToolError(text || 'Tool failed');
      try {
        return JSON.parse(text);
      } catch {
        throw new ToolError('Tool returned invalid JSON');
      }
    },

    async close() {
      await client.close();
    },
  };
}
