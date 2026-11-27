import type { ParkingRequest } from '@truck-parking/shared';
import { MOCK_LATENCY_MS, MOCK_SCENARIO } from '../config';
import { internalError } from '../errors';
import { MOCK_REQUESTS } from './requests';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function listMockRequests(): Promise<ParkingRequest[]> {
  if (MOCK_SCENARIO === 'loading') return new Promise<ParkingRequest[]>(() => undefined);
  await wait(MOCK_LATENCY_MS);
  if (MOCK_SCENARIO === 'error') throw internalError('Mock error scenario');
  return MOCK_SCENARIO === 'empty' ? [] : MOCK_REQUESTS;
}
