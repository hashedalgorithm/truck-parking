import { z } from 'zod';

const modelOutputSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  requestIds: z.array(z.string()).max(50).optional(),
  examples: z.array(z.string().max(120)).max(8).optional(),
});

export type ModelOutput = z.infer<typeof modelOutputSchema>;

// Tolerates code fences and surrounding prose; anything else is rejected.
export function parseModelOutput(content: string): ModelOutput | undefined {
  const start = content.indexOf('{');
  const end = content.lastIndexOf('}');
  if (start < 0 || end <= start) return undefined;
  try {
    const parsed = modelOutputSchema.safeParse(JSON.parse(content.slice(start, end + 1)));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

export const REPAIR_PROMPT =
  'Reply again with only a JSON object: {"message": string, "requestIds": string[]}. No other text.';
