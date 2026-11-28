import { describe, expect, it } from 'vitest';
import { createApiClient, ApiUnavailableError } from './client';
import { request } from '../test-support';

const config = { API_BASE_URL: 'http://api.test/api', API_TIMEOUT_MS: 1000 };
const reply =
  (body: unknown, status = 200) =>
  async () =>
    new Response(JSON.stringify(body), { status });

describe('api client', () => {
  it('parses valid requests', async () => {
    const api = createApiClient(config, reply([request({ id: 'r1' })]));
    expect((await api.getRequests()).map((r) => r.id)).toEqual(['r1']);
  });

  it('rejects data with invalid dates', async () => {
    const api = createApiClient(config, reply([request({ id: 'r1', requestedFrom: 'tomorrow' })]));
    await expect(api.getRequests()).rejects.toThrow(ApiUnavailableError);
  });

  it('returns undefined for a 404 and reports an unreachable API', async () => {
    expect(await createApiClient(config, reply({}, 404)).getRequest('x')).toBeUndefined();
    const down = createApiClient(config, async () => {
      throw new TypeError('fetch failed');
    });
    expect(await down.isReachable()).toBe(false);
  });
});
