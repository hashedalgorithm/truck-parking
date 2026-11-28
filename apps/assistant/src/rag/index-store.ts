import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

const indexSchema = z.object({
  model: z.string(),
  chunks: z.array(
    z.object({
      id: z.string(),
      source: z.string(),
      heading: z.string(),
      text: z.string(),
      embedding: z.array(z.number()),
    }),
  ),
});

export type KnowledgeIndex = z.infer<typeof indexSchema>;

export async function saveIndex(file: string, index: KnowledgeIndex): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(index));
}

export async function loadIndex(file: string): Promise<KnowledgeIndex | undefined> {
  try {
    return indexSchema.parse(JSON.parse(await readFile(file, 'utf8')));
  } catch {
    return undefined;
  }
}
