import type { ParkingSpot } from '@truck-parking/shared';
import { USE_MOCK } from './config';
import { internalError } from './errors';
import { isParkingSpotList } from './guards';
import { requestJson } from './http';
import { listMockSpots } from './mock/handlers';

async function fetchSpots(): Promise<ParkingSpot[]> {
  const body = await requestJson('/parking-spots');
  if (!isParkingSpotList(body)) throw internalError('Unexpected response shape');
  return body;
}

export const listParkingSpots = (): Promise<ParkingSpot[]> =>
  USE_MOCK ? listMockSpots() : fetchSpots();
