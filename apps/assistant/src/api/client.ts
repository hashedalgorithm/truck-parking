import type { ParkingRequest, ParkingSpot } from '@truck-parking/shared';
import { z } from 'zod';
import type { Config } from '../config';
import { parkingRequestSchema, parkingSpotSchema } from './schemas';

export type SpotWindowQuery = { from: string; until: string; zone?: string; available?: boolean };

export type ApiClient = {
  getRequests(): Promise<ParkingRequest[]>;
  getRequest(id: string): Promise<ParkingRequest | undefined>;
  getSpots(query?: SpotWindowQuery): Promise<ParkingSpot[]>;
  isReachable(): Promise<boolean>;
};

export class ApiUnavailableError extends Error {}

export function createApiClient(
  config: Pick<Config, 'API_BASE_URL' | 'API_TIMEOUT_MS'>,
  fetchImpl: typeof fetch = fetch,
): ApiClient {
  const base = config.API_BASE_URL.replace(/\/+$/, '');

  async function get(path: string): Promise<Response> {
    try {
      return await fetchImpl(`${base}${path}`, {
        signal: AbortSignal.timeout(config.API_TIMEOUT_MS),
      });
    } catch {
      throw new ApiUnavailableError('The parking API is not reachable');
    }
  }

  async function readJson<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
    if (!response.ok) throw new ApiUnavailableError(`The parking API returned ${response.status}`);
    const parsed = schema.safeParse(await response.json());
    if (!parsed.success) throw new ApiUnavailableError('The parking API returned unexpected data');
    return parsed.data;
  }

  return {
    getRequests: async () => readJson(await get('/requests'), z.array(parkingRequestSchema)),

    async getRequest(id) {
      const response = await get(`/requests/${encodeURIComponent(id)}`);
      return response.status === 404 ? undefined : readJson(response, parkingRequestSchema);
    },

    async getSpots(query) {
      const params = new URLSearchParams();
      if (query) {
        params.set('from', query.from);
        params.set('until', query.until);
        if (query.zone) params.set('zone', query.zone);
        if (query.available !== undefined) params.set('available', String(query.available));
      }
      const suffix = params.size ? `?${params.toString()}` : '';
      return readJson(await get(`/parking-spots${suffix}`), z.array(parkingSpotSchema));
    },

    async isReachable() {
      try {
        return (await get('/parking-spots')).ok;
      } catch {
        return false;
      }
    },
  };
}
