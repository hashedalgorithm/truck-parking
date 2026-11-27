import { app, type HttpRequest, type HttpResponseInit } from '@azure/functions';
import { parkingRequestService } from '../lib/container';
import { readJsonBody } from '../lib/http';
import { withErrorHandling } from '../middleware/with-error-handling';
import { createParkingRequestSchema, updateStatusSchema } from '../schemas/parking-request';
import { parseInput } from '../schemas/parse';
import type { ParkingRequestService } from '../services/parking-request-service';

export function createRequestHandlers(service: ParkingRequestService) {
  const idOf = (request: HttpRequest) => request.params.id ?? '';

  return {
    list: withErrorHandling(async (): Promise<HttpResponseInit> => ({
      status: 200,
      jsonBody: await service.list(),
    })),
    get: withErrorHandling(async (request): Promise<HttpResponseInit> => ({
      status: 200,
      jsonBody: await service.get(idOf(request)),
    })),
    create: withErrorHandling(async (request): Promise<HttpResponseInit> => {
      const input = parseInput(createParkingRequestSchema, await readJsonBody(request));
      return { status: 201, jsonBody: await service.create(input) };
    }),
    updateStatus: withErrorHandling(async (request): Promise<HttpResponseInit> => {
      const change = parseInput(updateStatusSchema, await readJsonBody(request));
      return { status: 200, jsonBody: await service.updateStatus(idOf(request), change) };
    }),
    remove: withErrorHandling(async (request): Promise<HttpResponseInit> => {
      await service.remove(idOf(request));
      return { status: 204 };
    }),
  };
}

const handlers = createRequestHandlers(parkingRequestService);

app.http('listRequests', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'requests',
  handler: handlers.list,
});
app.http('getRequest', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'requests/{id}',
  handler: handlers.get,
});
app.http('createRequest', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'requests',
  handler: handlers.create,
});
app.http('updateRequestStatus', {
  methods: ['PATCH'],
  authLevel: 'anonymous',
  route: 'requests/{id}/status',
  handler: handlers.updateStatus,
});
app.http('deleteRequest', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'requests/{id}',
  handler: handlers.remove,
});
