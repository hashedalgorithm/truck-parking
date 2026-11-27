import { apiFetch } from '@/api/api';
import { internalError } from '@/api/errors';
import { isParkingRequest, isParkingRequestList, isParkingSpotList } from '@/api/guards';
import { toQueryString, type SpotQuery } from '@/api/spotQuery';
import type { ParkingRequest, ParkingSpot, UpdateStatusInput } from '@truck-parking/shared';

function expect<T>(body: unknown, guard: (value: unknown) => value is T): T {
  if (!guard(body)) throw internalError('Unexpected response shape');
  return body;
}

const requestPath = (id: string) => `/requests/${encodeURIComponent(id)}`;

export const getRequests = async (): Promise<ParkingRequest[]> =>
  expect(await apiFetch('/requests'), isParkingRequestList);

export const getRequest = async (id: string): Promise<ParkingRequest> =>
  expect(await apiFetch(requestPath(id)), isParkingRequest);

export const getParkingSpots = async (query: SpotQuery = {}): Promise<ParkingSpot[]> =>
  expect(await apiFetch(`/parking-spots${toQueryString(query)}`), isParkingSpotList);

export const updateRequestStatus = async (
  id: string,
  input: UpdateStatusInput,
): Promise<ParkingRequest> =>
  expect(
    await apiFetch(`${requestPath(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }),
    isParkingRequest,
  );
