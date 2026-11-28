export const PARKING_REQUEST_STATUSES = [
  'pending',
  'approved',
  'rejected',
  'checked_in',
  'checked_out',
] as const;
export type ParkingRequestStatus = (typeof PARKING_REQUEST_STATUSES)[number];

export const TRUCK_TYPES = ['solo', 'semi', 'tanker'] as const;
export type TruckType = (typeof TRUCK_TYPES)[number];

/** All datetimes are ISO 8601 strings. */
export type ParkingRequest = {
  id: string;
  driverName: string;
  licensePlate: string;
  truckType: TruckType;
  requestedFrom: string;
  requestedUntil: string;
  status: ParkingRequestStatus;
  parkingSpotId?: string;
  note?: string;
  createdAt: string;
};

export type ParkingSpot = {
  id: string;
  label: string;
  zone: string;
  available: boolean;
};

export type CreateParkingRequestInput = {
  driverName: string;
  licensePlate: string;
  truckType: TruckType;
  requestedFrom: string;
  requestedUntil: string;
  note?: string;
};

export type UpdateStatusInput =
  | { status: 'approved'; parkingSpotId: string }
  | { status: Exclude<ParkingRequestStatus, 'approved'>; parkingSpotId?: never };

export const API_ERROR_CODES = [
  'VALIDATION_ERROR',
  'NOT_FOUND',
  'METHOD_NOT_ALLOWED',
  'INVALID_TRANSITION',
  'SPOT_UNAVAILABLE',
  'ASSISTANT_UNAVAILABLE',
  'ASSISTANT_BAD_RESPONSE',
  'INTERNAL_ERROR',
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export type ApiError = {
  code: ApiErrorCode;
  message: string;
  details?: unknown;
};
