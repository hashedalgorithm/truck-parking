import { z } from 'zod';

const isoDateTime = z.iso.datetime({ offset: true });

export const spotQuerySchema = z
  .object({
    from: isoDateTime.optional(),
    until: isoDateTime.optional(),
    zone: z.string().trim().min(1).optional(),
    available: z.enum(['true', 'false']).optional(),
  })
  .refine((q) => (q.from === undefined) === (q.until === undefined), {
    message: 'from and until must be provided together',
    path: ['from'],
  })
  .refine((q) => !q.from || !q.until || Date.parse(q.until) > Date.parse(q.from), {
    message: 'until must be later than from',
    path: ['until'],
  })
  .transform(({ from, until, zone, available }) => ({
    window: from && until ? { from, until } : undefined,
    zone,
    available: available === undefined ? undefined : available === 'true',
  }));
