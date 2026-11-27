import type { ParkingRequest, UpdateStatusInput } from '@truck-parking/shared';
import { USE_MOCK } from './config';
import { internalError } from './errors';
import { isParkingRequest, isParkingRequestList } from './guards';
import { requestJson } from './http';
import { getMockRequest, listMockRequests, updateMockStatus } from './mock/handlers';

const requestPath = (id: string) => `/requests/${encodeURIComponent(id)}`;

function parseRequest(body: unknown): ParkingRequest {
  if (!isParkingRequest(body)) throw internalError('Unexpected response shape');
  return body;
}

async function fetchList(): Promise<ParkingRequest[]> {
  const body = await requestJson('/requests');
  if (!isParkingRequestList(body)) throw internalError('Unexpected response shape');
  return body;
}

export const listRequests = (): Promise<ParkingRequest[]> =>
  USE_MOCK ? listMockRequests() : fetchList();

export const getRequest = async (id: string): Promise<ParkingRequest> =>
  USE_MOCK ? getMockRequest(id) : parseRequest(await requestJson(requestPath(id)));

export const updateRequestStatus = async (
  id: string,
  input: UpdateStatusInput,
): Promise<ParkingRequest> =>
  USE_MOCK
    ? updateMockStatus(id, input)
    : parseRequest(
        await requestJson(`${requestPath(id)}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        }),
      );
