import { createApiClient } from './api/client';
import { loadSkills } from './agent/skills';
import { createAssistant } from './assistant';
import { loadConfig } from './config';
import { createHttpServer } from './http';
import { createHealthReporter } from './health';
import { createOllama, createRouter } from './llm';
import { INDEX_PATH, KNOWLEDGE_DIR, SKILLS_DIR, SYSTEM_PROMPT_PATH } from './paths';
import { loadIndex } from './rag/index-store';
import { loadKnowledgeDocs } from './rag/loader';
import { createKeywordRetriever } from './rag/keyword-retriever';
import { createRetriever } from './rag/retriever';
import { readFile } from 'node:fs/promises';

async function main(): Promise<void> {
  const config = loadConfig();
  const ollama = createOllama(config);
  const router = createRouter(config, ollama);
  const api = createApiClient(config);
  const index = await loadIndex(INDEX_PATH);
  const docs = await loadKnowledgeDocs(KNOWLEDGE_DIR);
  const assistant = createAssistant({
    config,
    router,
    api,
    vectorRetriever: index ? createRetriever(index, ollama) : undefined,
    keywordRetriever: createKeywordRetriever(docs),
    docs,
    skills: await loadSkills(SKILLS_DIR),
    basePrompt: await readFile(SYSTEM_PROMPT_PATH, 'utf8'),
  });

  createHttpServer({
    config,
    model: config.OLLAMA_MODEL,
    health: createHealthReporter(router, api, config.OLLAMA_MODEL),
    assistant,
    log: (message, error) => console.error(message, error),
  }).listen(config.PORT, config.HOST, () => {
    console.log(`Assistant listening on http://${config.HOST}:${config.PORT}`);
    if (!index)
      console.warn(
        'Knowledge index not found; run `npm run assistant:index` for Ollama knowledge search.',
      );
  });
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
