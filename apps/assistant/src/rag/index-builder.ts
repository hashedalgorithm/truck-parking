import type { LlmProvider } from '../llm/types';
import { chunkMarkdown } from './chunker';
import type { KnowledgeIndex } from './index-store';
import type { KnowledgeDoc } from './loader';

export async function buildIndex(docs: KnowledgeDoc[], llm: LlmProvider): Promise<KnowledgeIndex> {
  const chunks = docs.flatMap((doc) => chunkMarkdown(doc.name, doc.text));
  const embeddings = await llm.embed(chunks.map((c) => `${c.heading}\n${c.text}`));
  return {
    model: llm.embedModel,
    chunks: chunks.map((chunk, i) => ({ ...chunk, embedding: embeddings[i] ?? [] })),
  };
}
