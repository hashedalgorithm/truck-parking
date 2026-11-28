import { readFile } from 'node:fs/promises';
import { createApiClient } from './api/client';
import { loadSkills } from './agent/skills';
import { createAssistant } from './assistant';
import { loadConfig } from './config';
import { createHealthReporter } from './health';
import { createHttpServer } from './http';
import { createLlmProvider } from './llm';
import { INDEX_PATH, KNOWLEDGE_DIR, SKILLS_DIR, SYSTEM_PROMPT_PATH } from './paths';
import { loadIndex } from './rag/index-store';
import { loadKnowledgeDocs } from './rag/loader';
import { createLazyRetriever } from './rag/retriever';

async function main(): Promise<void> {
  const config = loadConfig();
  const llm = createLlmProvider(config);
  const api = createApiClient(config);
  const assistant = createAssistant({
    config,
    llm,
    api,
    retriever: createLazyRetriever(() => loadIndex(INDEX_PATH), llm, console.warn),
    docs: await loadKnowledgeDocs(KNOWLEDGE_DIR),
    skills: await loadSkills(SKILLS_DIR),
    basePrompt: await readFile(SYSTEM_PROMPT_PATH, 'utf8'),
  });

  createHttpServer({
    config,
    model: config.OLLAMA_MODEL,
    health: createHealthReporter(llm, api),
    assistant,
    log: (message, error) => console.error(message, error),
  }).listen(config.PORT, config.HOST, () => {
    console.log(`Assistant listening on http://${config.HOST}:${config.PORT}`);
  });
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
