import { describe, expect, it } from 'vitest';
import { health } from './health';

describe('health', () => {
  it('returns 200 ok', async () => {
    const res = await health();
    expect(res.status).toBe(200);
    expect(res.jsonBody).toEqual({ status: 'ok' });
  });
});
