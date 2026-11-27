import {
  canTransition,
  type ParkingRequest,
  type ParkingSpot,
  type UpdateStatusInput,
} from '@truck-parking/shared';
import { MOCK_LATENCY_MS, MOCK_SCENARIO } from '../config';
import { apiError, internalError } from '../errors';
import { MOCK_REQUESTS } from './requests';
import type { SpotQuery } from '../spotQuery';
import { MOCK_SPOTS } from './spots';

let store: ParkingRequest[] = MOCK_REQUESTS;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function simulate(): Promise<void> {
  if (MOCK_SCENARIO === 'loading') await new Promise<never>(() => undefined);
  await wait(MOCK_LATENCY_MS);
  if (MOCK_SCENARIO === 'error') throw internalError('Mock error scenario');
}

const HOLDING_STATUSES = ['approved', 'checked_in'];

type Window = { from: string; until: string };

// Half-open [from, until): back-to-back slots do not overlap.
const overlaps = (request: ParkingRequest, { from, until }: Window): boolean =>
  Date.parse(request.requestedFrom) < Date.parse(until) &&
  Date.parse(from) < Date.parse(request.requestedUntil);

const isHeld = (spotId: string, window: Window, ignoreId?: string): boolean =>
  store.some(
    (request) =>
      request.id !== ignoreId &&
      request.parkingSpotId === spotId &&
      HOLDING_STATUSES.includes(request.status) &&
      overlaps(request, window),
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

export async function listMockSpots({ from, until, zone }: SpotQuery): Promise<ParkingSpot[]> {
  await simulate();
  return MOCK_SPOTS.filter((spot) => !zone || spot.zone === zone).map((spot) => ({
    ...spot,
    available: !from || !until || !isHeld(spot.id, { from, until }),
  }));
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
    if (
      isHeld(
        input.parkingSpotId,
        { from: current.requestedFrom, until: current.requestedUntil },
        id,
      )
    ) {
      throw apiError('SPOT_UNAVAILABLE', 'That parking spot is no longer available');
    }
  }
  const updated: ParkingRequest = { ...current, status: input.status };
  if (input.parkingSpotId) updated.parkingSpotId = input.parkingSpotId;
  store = store.map((request) => (request.id === id ? updated : request));
  return updated;
}
