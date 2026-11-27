import { API_ERROR_CODES, type ApiError, type ApiErrorCode } from '@truck-parking/shared';
import { isOneOf, isRecord } from '@/api/guards';

export class ApiRequestError extends Error {
  constructor(readonly error: ApiError) {
    super(error.message);
  }
}

export function isApiError(value: unknown): value is ApiError {
  return (
    isRecord(value) && isOneOf(API_ERROR_CODES, value.code) && typeof value.message === 'string'
  );
}

export const apiError = (code: ApiErrorCode, message: string): ApiRequestError =>
  new ApiRequestError({ code, message });

export const internalError = (message: string): ApiRequestError =>
  apiError('INTERNAL_ERROR', message);

export const isSpotUnavailable = (error: unknown): boolean =>
  error instanceof ApiRequestError && error.error.code === 'SPOT_UNAVAILABLE';

export const isNotFound = (error: unknown): boolean =>
  error instanceof ApiRequestError && error.error.code === 'NOT_FOUND';

const STATUS_CODES: Record<number, ApiErrorCode> = {
  400: 'VALIDATION_ERROR',
  404: 'NOT_FOUND',
  409: 'INVALID_TRANSITION',
};

export const errorFromStatus = (status: number): ApiRequestError =>
  apiError(STATUS_CODES[status] ?? 'INTERNAL_ERROR', `Request failed with status ${status}`);
