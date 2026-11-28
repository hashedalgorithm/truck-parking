import { chunkMarkdown } from './chunker';
import type { KnowledgeDoc } from './loader';
import type { Retriever } from './retriever';

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'are',
  'what',
  'how',
  'why',
  'does',
  'can',
  'with',
]);

const tokens = (text: string) =>
  [...new Set(text.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [])].filter((t) => !STOP_WORDS.has(t));

// Lexical fallback for when no embedding model is available.
export function createKeywordRetriever(docs: KnowledgeDoc[]): Retriever {
  const chunks = docs.flatMap((doc) => chunkMarkdown(doc.name, doc.text));
  return {
    async search(query, topK) {
      const wanted = tokens(query);
      return chunks
        .map((chunk) => {
          const text = chunk.text.toLowerCase();
          const heading = chunk.heading.toLowerCase();
          const score = wanted.reduce(
            (sum, t) => sum + (text.includes(t) ? 1 : 0) + (heading.includes(t) ? 1 : 0),
            0,
          );
          return { source: chunk.source, heading: chunk.heading, text: chunk.text, score };
        })
        .filter((hit) => hit.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, topK);
    },
  };
}
