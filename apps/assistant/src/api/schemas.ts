import {
  PARKING_REQUEST_STATUSES,
  TRUCK_TYPES,
  type ParkingRequest,
  type ParkingSpot,
} from '@truck-parking/shared';
import { z } from 'zod';

export const parkingRequestSchema: z.ZodType<ParkingRequest> = z.object({
  id: z.string(),
  driverName: z.string(),
  licensePlate: z.string(),
  truckType: z.enum(TRUCK_TYPES),
  requestedFrom: z.string(),
  requestedUntil: z.string(),
  status: z.enum(PARKING_REQUEST_STATUSES),
  parkingSpotId: z.string().optional(),
  note: z.string().optional(),
  createdAt: z.string(),
});

export const parkingSpotSchema: z.ZodType<ParkingSpot> = z.object({
  id: z.string(),
  label: z.string(),
  zone: z.string(),
  available: z.boolean(),
});
