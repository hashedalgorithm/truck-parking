import { describe, expect, it } from 'vitest';
import type { HttpRequest } from '@azure/functions';
import { health } from './health';

describe('health', () => {
  it('returns 200 ok', async () => {
    const res = await health({} as HttpRequest);
    expect(res.status).toBe(200);
    expect(res.jsonBody).toEqual({ status: 'ok' });
  });
});
