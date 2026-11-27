import { API_ERROR_CODES, type ApiError } from '@truck-parking/shared';
import { isOneOf, isRecord } from './guards';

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

export const internalError = (message: string): ApiRequestError =>
  new ApiRequestError({ code: 'INTERNAL_ERROR', message });
