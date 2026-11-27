import type { ParkingRequest } from '@truck-parking/shared';
import { MOCK_REQUESTS } from './mock/requests';

const MOCK_LATENCY_MS = 600;

// Replace with fetch(`${API_URL}/requests`) once the backend is wired.
export async function listRequests(): Promise<ParkingRequest[]> {
  await new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));
  return MOCK_REQUESTS;
}
