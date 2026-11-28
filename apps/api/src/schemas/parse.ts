import type { z } from 'zod';
import { ValidationError } from '../errors';
import { formatIssue } from './issue-messages';

export function parseInput<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data, { reportInput: true });
  if (result.success) return result.data;
  const all = result.error.issues.flatMap((issue) =>
    issue.code === 'unrecognized_keys'
      ? issue.keys.map((key) => ({
          path: [...issue.path, key].join('.'),
          message: formatIssue({ ...issue, keys: [key] }),
        }))
      : [{ path: issue.path.join('.') || 'body', message: formatIssue(issue) }],
  );
  const details = all.filter((d, i) => all.findIndex((o) => o.path === d.path) === i);
  const [first] = result.error.issues;
  throw new ValidationError(first ? formatIssue(first) : 'Invalid request', details);
}
