import type { Skill } from './skills';

export function buildSystemPrompt(base: string, skills: Skill[], now: Date): string {
  const skillText = skills
    .map((s) => `### Skill: ${s.name}\n${s.description}\n\n${s.instructions}`)
    .join('\n\n');
  return `${base.trim()}\n\nCurrent time: ${now.toString()} (${now.toISOString()})\n\n## Skills\n\n${skillText}`;
}
