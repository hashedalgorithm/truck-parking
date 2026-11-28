import { TRUCK_TYPES } from '@truck-parking/shared';
import { z } from 'zod';

const PAST_TOLERANCE_MS = 5 * 60_000;
const NOTE_MAX_LENGTH = 500;

const isoDateTime = z.iso.datetime({ offset: true, error: 'Enter a valid date and time.' });

export const createRequestSchema = z
  .object({
    driverName: z
      .string()
      .trim()
      .min(2, 'Enter the driver’s name (at least 2 characters).')
      .max(80, 'Name can be at most 80 characters.')
      .regex(/^[\p{L}][\p{L} .'’-]*$/u, 'Use letters, spaces and . ’ - only.'),
    licensePlate: z
      .string()
      .trim()
      .toUpperCase()
      .min(2, 'Enter the licence plate (at least 2 characters).')
      .max(10, 'Plate can be at most 10 characters.')
      .regex(/^[\p{L}\d][\p{L}\d -]*$/u, 'Use letters, digits, spaces and hyphens only.'),
    truckType: z.enum(TRUCK_TYPES, { error: 'Choose a truck type.' }),
    requestedFrom: isoDateTime.refine(
      (value) => Date.parse(value) >= Date.now() - PAST_TOLERANCE_MS,
      {
        error: 'Arrival cannot be in the past.',
      },
    ),
    requestedUntil: isoDateTime,
    note: z
      .string()
      .trim()
      .max(NOTE_MAX_LENGTH, `Note can be at most ${NOTE_MAX_LENGTH} characters.`),
  })
  .refine(
    ({ requestedFrom, requestedUntil }) => Date.parse(requestedUntil) > Date.parse(requestedFrom),
    {
      path: ['requestedUntil'],
      error: 'Departure must be after arrival.',
    },
  );

export type CreateRequestValues = z.input<typeof createRequestSchema>;
export type CreateRequestOutput = z.output<typeof createRequestSchema>;
export { NOTE_MAX_LENGTH };
