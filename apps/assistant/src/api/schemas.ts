import {
  PARKING_REQUEST_STATUSES,
  TRUCK_TYPES,
  type ParkingRequest,
  type ParkingSpot,
} from '@truck-parking/shared';
import { z } from 'zod';

const isoDateTime = z.iso.datetime({ offset: true });

export const parkingRequestSchema: z.ZodType<ParkingRequest> = z.object({
  id: z.string(),
  driverName: z.string(),
  licensePlate: z.string(),
  truckType: z.enum(TRUCK_TYPES),
  requestedFrom: isoDateTime,
  requestedUntil: isoDateTime,
  status: z.enum(PARKING_REQUEST_STATUSES),
  parkingSpotId: z.string().optional(),
  note: z.string().optional(),
  createdAt: isoDateTime,
});

export const parkingSpotSchema: z.ZodType<ParkingSpot> = z.object({
  id: z.string(),
  label: z.string(),
  zone: z.string(),
  available: z.boolean(),
});
