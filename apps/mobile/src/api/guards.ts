import {
  PARKING_REQUEST_STATUSES,
  TRUCK_TYPES,
  type AssistantChatResponse,
  type AssistantHealth,
  type AssistantSuggestion,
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

const PROVIDERS = ['ollama', 'rules'] as const;

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const isSuggestion = (value: unknown): value is AssistantSuggestion =>
  isRecord(value) &&
  typeof value.requestId === 'string' &&
  isOneOf(PARKING_REQUEST_STATUSES, value.status) &&
  isOptionalString(value.parkingSpotId) &&
  typeof value.reason === 'string';

export const isAssistantChatResponse = (value: unknown): value is AssistantChatResponse =>
  isRecord(value) &&
  typeof value.message === 'string' &&
  isParkingRequestList(value.requests) &&
  (value.suggestion === undefined || isSuggestion(value.suggestion)) &&
  (value.examples === undefined || isStringList(value.examples)) &&
  (value.provider === undefined || isOneOf(PROVIDERS, value.provider));

export const isAssistantHealth = (value: unknown): value is AssistantHealth =>
  isRecord(value) &&
  isOneOf(['ok', 'degraded'] as const, value.status) &&
  isOneOf(['up', 'down'] as const, value.ollama) &&
  typeof value.model === 'string' &&
  typeof value.apiReachable === 'boolean' &&
  (value.provider === undefined || isOneOf(PROVIDERS, value.provider));
