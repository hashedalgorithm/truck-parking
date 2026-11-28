import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { KnowledgeDoc } from '../rag/loader';
import { createToolDefinitions, type ToolDeps } from './tools';

export type McpDeps = ToolDeps & { docs: KnowledgeDoc[] };

export function createMcpServer(deps: McpDeps): McpServer {
  const server = new McpServer({ name: 'truck-parking-assistant', version: '0.0.0' });

  for (const tool of createToolDefinitions(deps)) {
    server.registerTool(
      tool.name,
      { description: tool.description, inputSchema: tool.inputSchema },
      async (args) => {
        try {
          const result = await tool.run(args);
          return { content: [{ type: 'text' as const, text: JSON.stringify(result) }] };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Tool failed';
          return { isError: true, content: [{ type: 'text' as const, text: message }] };
        }
      },
    );
  }

  for (const doc of deps.docs) {
    server.registerResource(
      doc.name,
      `knowledge://${doc.name}`,
      { title: doc.name, mimeType: 'text/markdown' },
      async (uri) => ({ contents: [{ uri: uri.href, mimeType: 'text/markdown', text: doc.text }] }),
    );
  }
  return server;
}
