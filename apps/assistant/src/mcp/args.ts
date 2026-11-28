import { PARKING_REQUEST_STATUSES, TRUCK_TYPES } from '@truck-parking/shared';
import { z } from 'zod';

// Small models send "", null, "true" or "Checked In"; normalise before validating.
const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value;

const words = (value: unknown) =>
  typeof value === 'string'
    ? value
        .trim()
        .toLowerCase()
        .replace(/[\s-]+/g, '_')
    : value;

export const statusArg = z.preprocess(
  (value) => words(blankToUndefined(value)),
  z.enum(PARKING_REQUEST_STATUSES),
);

export const truckTypeArg = z.preprocess((value) => {
  const normalized = words(blankToUndefined(value));
  return typeof normalized === 'string' && normalized.endsWith('s')
    ? normalized.slice(0, -1)
    : normalized;
}, z.enum(TRUCK_TYPES));

export const booleanArg = z.preprocess((value) => {
  const normalized = blankToUndefined(value);
  if (typeof normalized !== 'string') return normalized;
  const lowered = normalized.trim().toLowerCase();
  return lowered === 'true' ? true : lowered === 'false' ? false : normalized;
}, z.boolean());

export const optionalText = z.preprocess(blankToUndefined, z.string().min(1).optional());

export const optionalDateTime = z.preprocess(
  blankToUndefined,
  z.iso.datetime({ offset: true }).optional(),
);
