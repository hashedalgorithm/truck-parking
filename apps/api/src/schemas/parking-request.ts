import {
  DRIVER_NAME_MAX_LENGTH,
  DRIVER_NAME_MIN_LENGTH,
  DRIVER_NAME_PATTERN,
  LICENSE_PLATE_MAX_LENGTH,
  LICENSE_PLATE_MIN_LENGTH,
  LICENSE_PLATE_PATTERN,
  NOTE_MAX_LENGTH,
  TRUCK_TYPES,
  type CreateParkingRequestInput,
  type UpdateStatusInput,
} from '@truck-parking/shared';
import { z } from 'zod';

const text = z.string().trim().min(1);
const isoDateTime = z.iso.datetime({ offset: true });

export const createParkingRequestSchema: z.ZodType<CreateParkingRequestInput> = z.strictObject({
  driverName: z
    .string()
    .trim()
    .min(DRIVER_NAME_MIN_LENGTH)
    .max(DRIVER_NAME_MAX_LENGTH)
    .regex(DRIVER_NAME_PATTERN),
  licensePlate: z
    .string()
    .trim()
    .toUpperCase()
    .min(LICENSE_PLATE_MIN_LENGTH)
    .max(LICENSE_PLATE_MAX_LENGTH)
    .regex(LICENSE_PLATE_PATTERN),
  truckType: z.enum(TRUCK_TYPES),
  requestedFrom: isoDateTime,
  requestedUntil: isoDateTime,
  note: z.string().trim().max(NOTE_MAX_LENGTH).optional(),
});

export const updateStatusSchema: z.ZodType<UpdateStatusInput> = z.discriminatedUnion('status', [
  z.strictObject({ status: z.literal('approved'), parkingSpotId: text }),
  z.strictObject({
    status: z.enum(['pending', 'rejected', 'checked_in', 'checked_out']),
    parkingSpotId: z.never().optional(),
  }),
]);
