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
    message: 'Provide both from and until, or neither',
    path: ['from'],
  })
  .refine(
    (q) =>
      !q.from ||
      !q.until ||
      Number.isNaN(Date.parse(q.from)) ||
      Number.isNaN(Date.parse(q.until)) ||
      Date.parse(q.until) > Date.parse(q.from),
    {
      message: 'Until must be later than from',
      path: ['until'],
    },
  )
  .transform(({ from, until, zone, available }) => ({
    window: from && until ? { from, until } : undefined,
    zone,
    available: available === undefined ? undefined : available === 'true',
  }));
