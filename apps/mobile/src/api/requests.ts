import type { ParkingRequest } from '@truck-parking/shared';
import { USE_MOCK } from './config';
import { internalError } from './errors';
import { isParkingRequestList } from './guards';
import { requestJson } from './http';
import { listMockRequests } from './mock/listRequests';

async function listApiRequests(): Promise<ParkingRequest[]> {
  const body = await requestJson('/requests');
  if (!isParkingRequestList(body)) throw internalError('Unexpected response shape');
  return body;
}

export const listRequests = (): Promise<ParkingRequest[]> =>
  USE_MOCK ? listMockRequests() : listApiRequests();
