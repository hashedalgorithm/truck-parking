import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createApiClient } from '../api/client';
import { loadConfig } from '../config';
import { createLlmProvider } from '../llm';
import { INDEX_PATH, KNOWLEDGE_DIR } from '../paths';
import { loadIndex } from '../rag/index-store';
import { loadKnowledgeDocs } from '../rag/loader';
import { createLazyRetriever } from '../rag/retriever';
import { createMcpServer } from './server';

async function main(): Promise<void> {
  const config = loadConfig();
  const server = createMcpServer({
    api: createApiClient(config),
    retriever: createLazyRetriever(
      () => loadIndex(INDEX_PATH),
      createLlmProvider(config),
      console.error,
    ),
    docs: await loadKnowledgeDocs(KNOWLEDGE_DIR),
    now: () => new Date(),
    unusualMinHours: config.UNUSUAL_MIN_HOURS,
    ragTopK: config.RAG_TOP_K,
  });
  await server.connect(new StdioServerTransport());
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
