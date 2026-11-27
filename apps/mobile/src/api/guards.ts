import {
  PARKING_REQUEST_STATUSES,
  TRUCK_TYPES,
  type ParkingRequest,
  type ParkingSpot,
} from '@truck-parking/shared';

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const isOneOf = <T extends string>(values: readonly T[], value: unknown): value is T =>
  typeof value === 'string' && values.some((candidate) => candidate === value);

const isIsoDate = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value));

const isOptionalString = (value: unknown): value is string | undefined =>
  value === undefined || typeof value === 'string';

export const isParkingRequest = (value: unknown): value is ParkingRequest =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.driverName === 'string' &&
  typeof value.licensePlate === 'string' &&
  isOneOf(TRUCK_TYPES, value.truckType) &&
  isIsoDate(value.requestedFrom) &&
  isIsoDate(value.requestedUntil) &&
  isIsoDate(value.createdAt) &&
  isOneOf(PARKING_REQUEST_STATUSES, value.status) &&
  isOptionalString(value.parkingSpotId) &&
  isOptionalString(value.note);

export const isParkingRequestList = (value: unknown): value is ParkingRequest[] =>
  Array.isArray(value) && value.every(isParkingRequest);

export const isParkingSpot = (value: unknown): value is ParkingSpot =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.label === 'string' &&
  typeof value.zone === 'string' &&
  typeof value.available === 'boolean';

export const isParkingSpotList = (value: unknown): value is ParkingSpot[] =>
  Array.isArray(value) && value.every(isParkingSpot);
