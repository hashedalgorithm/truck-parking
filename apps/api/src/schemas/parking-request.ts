import {
  TRUCK_TYPES,
  type CreateParkingRequestInput,
  type UpdateStatusInput,
} from '@truck-parking/shared';
import { z } from 'zod';

const text = z.string().trim().min(1);
const isoDateTime = z.iso.datetime({ offset: true });

export const createParkingRequestSchema: z.ZodType<CreateParkingRequestInput> = z.strictObject({
  driverName: text,
  licensePlate: text,
  truckType: z.enum(TRUCK_TYPES),
  requestedFrom: isoDateTime,
  requestedUntil: isoDateTime,
  note: z.string().trim().min(1).optional(),
});

export const updateStatusSchema: z.ZodType<UpdateStatusInput> = z.discriminatedUnion('status', [
  z.strictObject({ status: z.literal('approved'), parkingSpotId: text }),
  z.strictObject({ status: z.enum(['pending', 'rejected', 'checked_in', 'checked_out']) }),
]);
