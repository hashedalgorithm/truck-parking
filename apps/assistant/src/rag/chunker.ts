export type Chunk = { id: string; source: string; heading: string; text: string };

const MAX_CHARS = 800;

function splitLong(text: string): string[] {
  if (text.length <= MAX_CHARS) return [text];
  const parts: string[] = [];
  let current = '';
  for (const paragraph of text.split(/\n{2,}/)) {
    if (current && current.length + paragraph.length > MAX_CHARS) {
      parts.push(current.trim());
      current = '';
    }
    current += `${paragraph}\n\n`;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

// One chunk per heading section, long sections split at paragraph boundaries.
export function chunkMarkdown(source: string, markdown: string): Chunk[] {
  const sections = markdown
    .split(/\n(?=#{1,3} )/)
    .map((s) => s.trim())
    .filter(Boolean);
  return sections.flatMap((section, sectionIndex) => {
    const heading = /^#{1,3} (.+)$/m.exec(section)?.[1] ?? source;
    return splitLong(section).map((text, partIndex) => ({
      id: `${source}#${sectionIndex}.${partIndex}`,
      source,
      heading,
      text,
    }));
  });
}
