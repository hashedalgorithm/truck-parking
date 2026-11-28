import type { HttpRequest } from '@azure/functions';
import { describe, expect, it } from 'vitest';
import { ROUTES, methodNotAllowed } from './method-not-allowed';

describe('methodNotAllowed', () => {
  it('answers 405 with an Allow header and a readable message', async () => {
    const response = await methodNotAllowed(['GET', 'DELETE'])({ method: 'PUT' } as HttpRequest);
    expect(response.status).toBe(405);
    expect(response.headers).toEqual({ Allow: 'GET, DELETE' });
    expect(response.jsonBody).toEqual({
      code: 'METHOD_NOT_ALLOWED',
      message: 'PUT is not allowed here. Use GET or DELETE.',
    });
  });

  it('covers every API route', () => {
    expect(ROUTES.map((r) => r.route)).toEqual([
      'requests',
      'requests/{id}',
      'requests/{id}/status',
      'parking-spots',
    ]);
  });
});
