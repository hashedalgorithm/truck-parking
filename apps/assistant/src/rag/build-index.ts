import { loadConfig } from '../config';
import { createLlmProvider } from '../llm';
import { INDEX_PATH, KNOWLEDGE_DIR } from '../paths';
import { buildIndex } from './index-builder';
import { saveIndex } from './index-store';
import { loadKnowledgeDocs } from './loader';

async function main(): Promise<void> {
  const llm = createLlmProvider(loadConfig());
  const index = await buildIndex(await loadKnowledgeDocs(KNOWLEDGE_DIR), llm);
  await saveIndex(INDEX_PATH, index);
  console.log(`Indexed ${index.chunks.length} chunks into ${INDEX_PATH}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
