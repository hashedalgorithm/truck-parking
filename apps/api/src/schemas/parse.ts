import type { z } from 'zod';
import { ValidationError } from '../errors';
import { formatIssue } from './issue-messages';

export function parseInput<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data, { reportInput: true });
  if (result.success) return result.data;
  const details = result.error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: formatIssue(issue),
  }));
  throw new ValidationError(details[0]?.message ?? 'Invalid request', details);
}
