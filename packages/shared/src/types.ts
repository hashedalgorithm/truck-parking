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
};

export type CreateParkingRequestInput = {
  driverName: string;
  licensePlate: string;
  truckType: TruckType;
  requestedFrom: string;
  requestedUntil: string;
  note?: string;
};

export type UpdateStatusInput = {
  status: ParkingRequestStatus;
  parkingSpotId?: string;
};

export type ApiError = {
  code: string;
  message: string;
  details?: unknown;
};
