import { describe, expect, it } from 'vitest';
import { scriptedLlm } from '../test-support';
import { chunkMarkdown } from './chunker';
import { cosine } from './cosine';
import { buildIndex } from './index-builder';
import { createRetriever } from './retriever';

describe('chunkMarkdown', () => {
  it('splits by heading and keeps the heading', () => {
    const chunks = chunkMarkdown('doc', '# A\nfirst\n\n## B\nsecond');
    expect(chunks.map((c) => c.heading)).toEqual(['A', 'B']);
    expect(chunks[0]?.id).toBe('doc#0.0');
  });

  it('splits long sections at paragraph boundaries', () => {
    const paragraph = 'x'.repeat(500);
    const chunks = chunkMarkdown('doc', `# Long\n\n${paragraph}\n\n${paragraph}\n\n${paragraph}`);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((c) => c.text.length <= 1100)).toBe(true);
  });
});

describe('cosine', () => {
  it('scores identical, orthogonal and empty vectors', () => {
    expect(cosine([1, 0], [1, 0])).toBeCloseTo(1);
    expect(cosine([1, 0], [0, 1])).toBeCloseTo(0);
    expect(cosine([0, 0], [1, 1])).toBe(0);
  });
});

describe('retriever', () => {
  it('returns nothing and warns when the index was built with another embedding model', async () => {
    const warnings: string[] = [];
    const index = { model: 'other-embed', chunks: [] };
    const retriever = createRetriever(index, scriptedLlm([]), (m) => warnings.push(m));
    expect(await retriever.search('anything', 3)).toEqual([]);
    expect(warnings[0]).toContain("'other-embed'");
    expect(warnings[0]).toContain("'test-embed'");
  });

  it('builds an index and returns the nearest chunks first', async () => {
    const vectors: Record<string, number[]> = {
      'A\n# A\ntransitions': [1, 0],
      'B\n# B\nspots': [0, 1],
    };
    const llm = {
      ...scriptedLlm([]),
      embed: async (texts: string[]) =>
        texts.map((t) => vectors[t] ?? (t.includes('spot') ? [0, 1] : [1, 0])),
    };
    const index = await buildIndex(
      [
        { name: 'a', text: '# A\ntransitions' },
        { name: 'b', text: '# B\nspots' },
      ],
      llm,
    );
    expect(index.chunks).toHaveLength(2);
    expect(index.model).toBe('test-embed');

    const hits = await createRetriever(index, llm).search('which spot is free', 1);
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ source: 'b', heading: 'B' });
  });
});
