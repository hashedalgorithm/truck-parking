import type { LlmProvider } from '../llm/types';
import { cosine } from './cosine';
import type { KnowledgeIndex } from './index-store';

export type SearchHit = { source: string; heading: string; text: string; score: number };

export type Retriever = { search(query: string, topK: number): Promise<SearchHit[]> };

export function createRetriever(
  index: KnowledgeIndex,
  llm: Pick<LlmProvider, 'embed' | 'embedModel'>,
  warn: (message: string) => void = console.warn,
): Retriever {
  const compatible = index.model === llm.embedModel;
  if (!compatible) {
    warn(
      `Knowledge index was built with '${index.model}' but OLLAMA_EMBED_MODEL is '${llm.embedModel}'; rebuild it with the index script. Knowledge search is disabled.`,
    );
  }
  return {
    async search(query, topK) {
      if (!compatible) return [];
      const [queryEmbedding] = await llm.embed([query]);
      if (!queryEmbedding) return [];
      return index.chunks
        .map((c) => ({
          source: c.source,
          heading: c.heading,
          text: c.text,
          score: cosine(queryEmbedding, c.embedding),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, topK);
    },
  };
}
