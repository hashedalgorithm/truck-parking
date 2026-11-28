import { describe, expect, it } from 'vitest';
import { SKILLS_DIR } from '../paths';
import { loadSkills, parseSkill } from './skills';

describe('skills', () => {
  it('parses front matter and body', () => {
    expect(parseSkill('---\nname: a\ndescription: b: c\n---\nBody', 'a.md')).toEqual({
      name: 'a',
      description: 'b: c',
      instructions: 'Body',
    });
  });

  it('rejects a file without front matter', () => {
    expect(() => parseSkill('no meta', 'x.md')).toThrow(/front matter/);
  });

  it('loads the shipped skills', async () => {
    const names = (await loadSkills(SKILLS_DIR)).map((s) => s.name);
    expect(names).toEqual([
      'app-help',
      'operator-queries',
      'spot-reservation-rules',
      'status-workflow',
      'suggestions-and-confirmation',
    ]);
  });
});
