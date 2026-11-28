import { app, type HttpRequest, type HttpResponseInit } from '@azure/functions';
import type { ApiError } from '@truck-parking/shared';

const ALL_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

type RouteMethods = { name: string; route: string; allowed: readonly string[] };

export const ROUTES: RouteMethods[] = [
  { name: 'requests', route: 'requests', allowed: ['GET', 'POST'] },
  { name: 'request', route: 'requests/{id}', allowed: ['GET', 'DELETE'] },
  { name: 'requestStatus', route: 'requests/{id}/status', allowed: ['PATCH'] },
  { name: 'parkingSpots', route: 'parking-spots', allowed: ['GET'] },
];

export function methodNotAllowed(
  allowed: readonly string[],
): (request: HttpRequest) => Promise<HttpResponseInit & { jsonBody: ApiError }> {
  return async (request) => ({
    status: 405,
    headers: { Allow: allowed.join(', ') },
    jsonBody: {
      code: 'METHOD_NOT_ALLOWED',
      message: `${request.method} is not allowed here. Use ${allowed.join(' or ')}.`,
    },
  });
}

for (const { name, route, allowed } of ROUTES) {
  app.http(`${name}MethodNotAllowed`, {
    methods: ALL_METHODS.filter((method) => !allowed.includes(method)),
    authLevel: 'anonymous',
    route,
    handler: methodNotAllowed(allowed),
  });
}
