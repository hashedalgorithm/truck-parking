import { existsSync } from 'node:fs';
import path from 'node:path';

function findPackageRoot(start: string): string {
  let dir = start;
  while (!existsSync(path.join(dir, 'package.json'))) {
    const parent = path.dirname(dir);
    if (parent === dir) throw new Error('Assistant package root not found');
    dir = parent;
  }
  return dir;
}

export const PACKAGE_ROOT = findPackageRoot(__dirname);
export const KNOWLEDGE_DIR = path.join(PACKAGE_ROOT, 'rag', 'data');
export const INDEX_PATH = path.join(PACKAGE_ROOT, 'rag', 'index', 'index.json');
export const SKILLS_DIR = path.join(PACKAGE_ROOT, 'skills');
export const SYSTEM_PROMPT_PATH = path.join(PACKAGE_ROOT, 'prompts', 'system.md');
