import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import type { ApiError } from '@truck-parking/shared';
import {
  InvalidTransitionError,
  NotFoundError,
  SpotUnavailableError,
  ValidationError,
} from '../errors';

type Handler = (request: HttpRequest, context: InvocationContext) => Promise<HttpResponseInit>;

function toErrorResponse(error: unknown): HttpResponseInit & { jsonBody: ApiError } {
  if (error instanceof ValidationError) {
    return {
      status: 400,
      jsonBody: { code: 'VALIDATION_ERROR', message: error.message, details: error.details },
    };
  }
  if (error instanceof NotFoundError) {
    return { status: 404, jsonBody: { code: 'NOT_FOUND', message: error.message } };
  }
  if (error instanceof InvalidTransitionError) {
    return { status: 409, jsonBody: { code: 'INVALID_TRANSITION', message: error.message } };
  }
  if (error instanceof SpotUnavailableError) {
    return { status: 409, jsonBody: { code: 'SPOT_UNAVAILABLE', message: error.message } };
  }
  return {
    status: 500,
    jsonBody: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' },
  };
}

export function withErrorHandling(handler: Handler): Handler {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      const response = toErrorResponse(error);
      if (response.status === 500) context.error('Unhandled error', error);
      return response;
    }
  };
}
