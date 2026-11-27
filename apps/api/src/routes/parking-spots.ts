import { app, type HttpResponseInit } from '@azure/functions';
import { parkingSpotService } from '../lib/container';
import { withErrorHandling } from '../middleware/with-error-handling';
import { spotQuerySchema } from '../schemas/parking-spot';
import { parseInput } from '../schemas/parse';
import type { ParkingSpotService } from '../services/parking-spot-service';

export function createSpotHandlers(service: ParkingSpotService) {
  return {
    list: withErrorHandling(async (request): Promise<HttpResponseInit> => {
      const filter = parseInput(spotQuerySchema, Object.fromEntries(request.query));
      return { status: 200, jsonBody: await service.list(filter) };
    }),
  };
}

const handlers = createSpotHandlers(parkingSpotService);

app.http('listParkingSpots', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'parking-spots',
  handler: handlers.list,
});
