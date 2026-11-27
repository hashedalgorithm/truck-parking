import type { ParkingSpot } from '@truck-parking/shared';
import { USE_MOCK } from './config';
import { internalError } from './errors';
import { isParkingSpotList } from './guards';
import { requestJson } from './http';
import { listMockSpots } from './mock/handlers';
import { toQueryString, type SpotQuery } from './spotQuery';

async function fetchSpots(query: SpotQuery): Promise<ParkingSpot[]> {
  const body = await requestJson(`/parking-spots${toQueryString(query)}`);
  if (!isParkingSpotList(body)) throw internalError('Unexpected response shape');
  return body;
}

export const listParkingSpots = (query: SpotQuery = {}): Promise<ParkingSpot[]> =>
  USE_MOCK ? listMockSpots(query) : fetchSpots(query);
