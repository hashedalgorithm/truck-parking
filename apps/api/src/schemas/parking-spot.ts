import { z } from 'zod';

export const spotQuerySchema = z.object({
  available: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
});
