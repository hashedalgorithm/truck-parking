import { apiFetch, ASSISTANT_SERVICE } from '@/api/api';
import {
  isAssistantChatResponse,
  isAssistantHealth,
  isParkingRequest,
  isParkingRequestList,
  isParkingSpotList,
} from '@/api/guards';
import { toQueryString, type SpotQuery } from '@/api/spotQuery';
import type {
  AssistantChatResponse,
  AssistantHealth,
  AssistantMessage,
  CreateParkingRequestInput,
  ParkingRequest,
  ParkingSpot,
  UpdateStatusInput,
} from '@truck-parking/shared';

function expect<T>(body: unknown, guard: (value: unknown) => value is T): T {
  if (!guard(body)) throw new Error('Unexpected response from the server');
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

export const createRequest = async (input: CreateParkingRequestInput): Promise<ParkingRequest> =>
  expect(
    await apiFetch('/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }),
    isParkingRequest,
  );

export const deleteRequest = async (id: string): Promise<void> => {
  await apiFetch(requestPath(id), { method: 'DELETE' });
};

export const postChat = async (messages: AssistantMessage[]): Promise<AssistantChatResponse> =>
  expect(
    await apiFetch(
      '/chat',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      },
      ASSISTANT_SERVICE,
    ),
    isAssistantChatResponse,
  );

export const getAssistantHealth = async (): Promise<AssistantHealth> =>
  expect(await apiFetch('/health', undefined, ASSISTANT_SERVICE), isAssistantHealth);
