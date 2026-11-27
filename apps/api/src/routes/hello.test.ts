import type { HttpRequest, InvocationContext } from '@azure/functions';
import { describe, expect, it } from 'vitest';
import { greet, helloByName, helloGet, helloPost } from './hello';

// Handlers only touch a few request members, so a small fake is enough.
const context = { log: () => undefined } as unknown as InvocationContext;

function fakeRequest(opts: {
  query?: Record<string, string>;
  params?: Record<string, string>;
  body?: unknown;
  invalidJson?: boolean;
}): HttpRequest {
  return {
    url: 'http://localhost:7071/api/hello',
    query: new URLSearchParams(opts.query),
    params: opts.params ?? {},
    json: async () => {
      if (opts.invalidJson) throw new SyntaxError('bad json');
      return opts.body;
    },
  } as unknown as HttpRequest;
}

describe('hello', () => {
  it('greet defaults to world', () => {
    expect(greet(undefined)).toEqual({ message: 'Hello, world!' });
    expect(greet('  ')).toEqual({ message: 'Hello, world!' });
  });

  it('GET uses the name query param', async () => {
    const res = await helloGet(fakeRequest({ query: { name: 'Ada' } }), context);
    expect(res.status).toBe(200);
    expect(res.jsonBody).toEqual({ message: 'Hello, Ada!' });
  });

  it('GET defaults to world', async () => {
    const res = await helloGet(fakeRequest({}), context);
    expect(res.jsonBody).toEqual({ message: 'Hello, world!' });
  });

  it('POST reads name from the JSON body', async () => {
    const res = await helloPost(fakeRequest({ body: { name: 'Bob' } }), context);
    expect(res.jsonBody).toEqual({ message: 'Hello, Bob!' });
  });

  it('POST returns 400 on invalid JSON', async () => {
    const res = await helloPost(fakeRequest({ invalidJson: true }), context);
    expect(res.status).toBe(400);
  });

  it('route param is used', async () => {
    const res = await helloByName(fakeRequest({ params: { name: 'Cy' } }), context);
    expect(res.jsonBody).toEqual({ message: 'Hello, Cy!' });
  });
});
