import {
  canTransition,
  type ParkingRequest,
  type ParkingSpot,
  type UpdateStatusInput,
} from '@truck-parking/shared';
import { MOCK_LATENCY_MS, MOCK_SCENARIO } from '../config';
import { apiError, internalError } from '../errors';
import { MOCK_REQUESTS } from './requests';
import { MOCK_SPOTS } from './spots';

let store: ParkingRequest[] = MOCK_REQUESTS;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function simulate(): Promise<void> {
  if (MOCK_SCENARIO === 'loading') await new Promise<never>(() => undefined);
  await wait(MOCK_LATENCY_MS);
  if (MOCK_SCENARIO === 'error') throw internalError('Mock error scenario');
}

const HOLDING_STATUSES = ['approved', 'checked_in'];

const isHeld = (spotId: string): boolean =>
  store.some(
    (request) => request.parkingSpotId === spotId && HOLDING_STATUSES.includes(request.status),
  );

const find = (id: string): ParkingRequest => {
  const request = store.find((candidate) => candidate.id === id);
  if (!request) throw apiError('NOT_FOUND', 'Parking request not found');
  return request;
};

export async function listMockRequests(): Promise<ParkingRequest[]> {
  await simulate();
  return MOCK_SCENARIO === 'empty' ? [] : store;
}

export async function listMockSpots(): Promise<ParkingSpot[]> {
  await simulate();
  return MOCK_SPOTS.map((spot) => ({ ...spot, available: !isHeld(spot.id) }));
}

export async function getMockRequest(id: string): Promise<ParkingRequest> {
  await simulate();
  return find(id);
}

export async function updateMockStatus(
  id: string,
  input: UpdateStatusInput,
): Promise<ParkingRequest> {
  await simulate();
  const current = find(id);
  if (!canTransition(current.status, input.status)) {
    throw apiError('INVALID_TRANSITION', `Cannot move from ${current.status} to ${input.status}`);
  }
  if (input.status === 'approved') {
    if (!MOCK_SPOTS.some((spot) => spot.id === input.parkingSpotId)) {
      throw apiError('VALIDATION_ERROR', 'Unknown parking spot');
    }
    if (isHeld(input.parkingSpotId)) {
      throw apiError('SPOT_UNAVAILABLE', 'That parking spot is no longer available');
    }
  }
  const updated: ParkingRequest = { ...current, status: input.status };
  if (input.parkingSpotId) updated.parkingSpotId = input.parkingSpotId;
  store = store.map((request) => (request.id === id ? updated : request));
  return updated;
}
