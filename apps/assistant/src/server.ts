import { createApiClient } from './api/client';
import { loadSkills } from './agent/skills';
import { createAssistant } from './assistant';
import { loadConfig } from './config';
import { createHttpServer } from './http';
import { createLlmProvider } from './llm';
import { INDEX_PATH, KNOWLEDGE_DIR, SKILLS_DIR, SYSTEM_PROMPT_PATH } from './paths';
import { loadIndex } from './rag/index-store';
import { loadKnowledgeDocs } from './rag/loader';
import { createRetriever } from './rag/retriever';
import { readFile } from 'node:fs/promises';

async function main(): Promise<void> {
  const config = loadConfig();
  const llm = createLlmProvider(config);
  const api = createApiClient(config);
  const index = await loadIndex(INDEX_PATH);
  const assistant = createAssistant({
    config,
    llm,
    api,
    retriever: index ? createRetriever(index, llm) : undefined,
    docs: await loadKnowledgeDocs(KNOWLEDGE_DIR),
    skills: await loadSkills(SKILLS_DIR),
    basePrompt: await readFile(SYSTEM_PROMPT_PATH, 'utf8'),
  });

  createHttpServer({
    config,
    llm,
    api,
    assistant,
    log: (message, error) => console.error(message, error),
  }).listen(config.PORT, config.HOST, () => {
    console.log(`Assistant listening on http://${config.HOST}:${config.PORT}`);
    if (!index) console.warn('Knowledge index not found; run `npm run assistant:index`.');
  });
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
