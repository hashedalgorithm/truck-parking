import { describe, expect, it } from 'vitest';
import { fakeApi, request, spot } from '../test-support';
import { createToolDefinitions } from './tools';

const requests = [
  request({ id: 'pending', status: 'pending' }),
  request({ id: 'closed', status: 'rejected' }),
];

function tool(name: string, spots = [spot('a1'), spot('a2', false)]) {
  const definition = createToolDefinitions({
    api: fakeApi(requests, spots),
    retriever: undefined,
    now: () => new Date('2026-12-01T12:00:00'),
    unusualMinHours: 48,
    ragTopK: 3,
  }).find((t) => t.name === name);
  if (!definition) throw new Error(`missing ${name}`);
  return definition;
}

describe('propose_status_update', () => {
  const propose = (args: Record<string, unknown>) =>
    tool('propose_status_update').run({ requestId: 'pending', reason: 'because', ...args });

  it('accepts a valid approval with a free spot', async () => {
    expect(await propose({ status: 'approved', parkingSpotId: 'a1' })).toMatchObject({
      valid: true,
      proposal: { requestId: 'pending', status: 'approved', parkingSpotId: 'a1' },
    });
  });

  it.each([
    [{ status: 'checked_in' }, 'Cannot change status from pending to checked in'],
    [{ status: 'approved', parkingSpotId: 'zz' }, 'Parking spot not found'],
    [
      { status: 'approved', parkingSpotId: 'a2' },
      'Spot A2 is already reserved for part of this time window',
    ],
  ])('rejects %j', async (args, problem) => {
    expect(await propose(args)).toMatchObject({ valid: false, problem });
  });

  it('includes parkingSpotId in a proposal only when approving', async () => {
    const result = await propose({ status: 'rejected', parkingSpotId: 'a1' });
    expect(result).toMatchObject({ valid: true, proposal: { status: 'rejected' } });
    expect(JSON.stringify(result)).not.toContain('parkingSpotId');
  });

  it('reports closed requests and unknown ids', async () => {
    expect(await propose({ requestId: 'closed', status: 'pending' })).toMatchObject({
      valid: false,
      problem: 'This request is closed (rejected) and can no longer change',
    });
    expect(await propose({ requestId: 'nope', status: 'rejected' })).toMatchObject({
      valid: false,
    });
  });

  it('builds the reason in code, ignoring the model text', async () => {
    const result = await propose({
      status: 'approved',
      parkingSpotId: 'a1',
      reason: 'Please confirm this status change.',
    });
    expect(result).toMatchObject({
      proposal: { reason: 'Approve request for Anna Schmidt (B-TR 1234) and assign spot A1' },
    });
  });

  it('picks the first free spot when none is given', async () => {
    expect(await propose({ status: 'approved' })).toMatchObject({
      valid: true,
      proposal: { parkingSpotId: 'a1' },
    });
  });

  it('reports when no spot is free', async () => {
    const result = await tool('propose_status_update', [spot('a1', false)]).run({
      requestId: 'pending',
      status: 'approved',
      reason: 'x',
    });
    expect(result).toMatchObject({
      valid: false,
      problem: 'No parking spot is free for that time window',
    });
  });

  it('rejects invalid input', async () => {
    await expect(propose({ status: 'flying' })).rejects.toThrow();
  });
});

describe('lenient arguments from small models', () => {
  it('normalises status, truck type and blank values', async () => {
    const result = await tool('list_requests').run({
      status: 'Rejected',
      truckType: 'Solos',
      from: '',
      until: null,
    });
    expect(result).toMatchObject({ requests: [{ id: 'closed' }] });
  });

  it('accepts string booleans and spaced statuses for proposals', async () => {
    expect(
      await tool('list_parking_spots').run({
        from: '2026-12-01T08:00:00Z',
        until: '2026-12-01T10:00:00Z',
        available: 'true',
      }),
    ).toMatchObject({ spots: expect.any(Array) });
    expect(
      await tool('propose_status_update').run({
        requestId: 'pending',
        status: 'Checked In',
        reason: 'x',
      }),
    ).toMatchObject({ valid: false });
  });

  it('still rejects genuinely invalid values', async () => {
    await expect(tool('list_requests').run({ status: 'flying' })).rejects.toThrow();
  });
});

describe('other tools', () => {
  it('list_requests filters by status', async () => {
    const result = await tool('list_requests').run({ status: 'rejected' });
    expect(result).toMatchObject({ requests: [{ id: 'closed' }] });
  });

  it('search_knowledge degrades without an index', async () => {
    expect(await tool('search_knowledge').run({ query: 'rules' })).toMatchObject({
      results: [],
      note: expect.stringContaining('not built'),
    });
  });
});
