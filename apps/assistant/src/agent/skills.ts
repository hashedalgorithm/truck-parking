import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

export type Skill = { name: string; description: string; instructions: string };

const frontMatterSchema = z.object({ name: z.string().min(1), description: z.string().min(1) });

export function parseSkill(source: string, fileName: string): Skill {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`Skill ${fileName} is missing front matter`);
  const fields = Object.fromEntries(
    (match[1] ?? '').split('\n').flatMap((line) => {
      const separator = line.indexOf(':');
      return separator > 0
        ? [[line.slice(0, separator).trim(), line.slice(separator + 1).trim()]]
        : [];
    }),
  );
  const meta = frontMatterSchema.parse(fields);
  return { ...meta, instructions: (match[2] ?? '').trim() };
}

export async function loadSkills(dir: string): Promise<Skill[]> {
  const files = (await readdir(dir)).filter((f) => f.endsWith('.md')).sort();
  return Promise.all(
    files.map(async (file) => parseSkill(await readFile(path.join(dir, file), 'utf8'), file)),
  );
}
