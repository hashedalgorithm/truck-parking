import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

export type KnowledgeDoc = { name: string; text: string };

export async function loadKnowledgeDocs(dir: string): Promise<KnowledgeDoc[]> {
  const files = (await readdir(dir)).filter((f) => f.endsWith('.md')).sort();
  return Promise.all(
    files.map(async (file) => ({
      name: path.basename(file, '.md'),
      text: await readFile(path.join(dir, file), 'utf8'),
    })),
  );
}
