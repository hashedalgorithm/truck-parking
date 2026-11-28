import {
  DRIVER_NAME_MAX_LENGTH,
  DRIVER_NAME_MIN_LENGTH,
  DRIVER_NAME_PATTERN,
  LICENSE_PLATE_MAX_LENGTH,
  LICENSE_PLATE_MIN_LENGTH,
  LICENSE_PLATE_PATTERN,
  NOTE_MAX_LENGTH,
  TRUCK_TYPES,
} from '@truck-parking/shared';
import { z } from 'zod';

const PAST_TOLERANCE_MS = 5 * 60_000;

const isoDateTime = z.iso.datetime({ offset: true, error: 'Enter a valid date and time.' });

export const createRequestSchema = z
  .object({
    driverName: z
      .string()
      .trim()
      .min(
        DRIVER_NAME_MIN_LENGTH,
        `Enter the driver’s name (at least ${DRIVER_NAME_MIN_LENGTH} characters).`,
      )
      .max(DRIVER_NAME_MAX_LENGTH, `Name can be at most ${DRIVER_NAME_MAX_LENGTH} characters.`)
      .regex(DRIVER_NAME_PATTERN, 'Use letters, spaces and . ’ - only.'),
    licensePlate: z
      .string()
      .trim()
      .toUpperCase()
      .min(
        LICENSE_PLATE_MIN_LENGTH,
        `Enter the licence plate (at least ${LICENSE_PLATE_MIN_LENGTH} characters).`,
      )
      .max(LICENSE_PLATE_MAX_LENGTH, `Plate can be at most ${LICENSE_PLATE_MAX_LENGTH} characters.`)
      .regex(LICENSE_PLATE_PATTERN, 'Use letters, digits, spaces and hyphens only.'),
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
