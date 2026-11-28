import type { HttpRequest, InvocationContext } from '@azure/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InMemoryParkingRequestRepository } from '../repositories/in-memory-parking-request-repository';
import { InMemoryParkingSpotRepository } from '../repositories/in-memory-parking-spot-repository';
import { InMemorySpotReservationRepository } from '../repositories/in-memory-spot-reservation-repository';
import { seedRequests } from '../repositories/seed';
import { seedReservations } from '../repositories/seed-reservations';
import { seedSpots } from '../repositories/seed-spots';
import { createParkingRequestService } from '../services/parking-request-service';
import { createRequestHandlers } from './requests';

const context = { log: vi.fn(), error: vi.fn() } as unknown as InvocationContext;

function fakeRequest(opts: {
  method?: string;
  params?: Record<string, string>;
  body?: unknown;
  rawBody?: string;
}) {
  return {
    method: opts.method ?? 'GET',
    url: 'http://localhost:7071/api/requests',
    query: new URLSearchParams(),
    params: opts.params ?? {},
    text: async () => opts.rawBody ?? (opts.body === undefined ? '' : JSON.stringify(opts.body)),
  } as unknown as HttpRequest;
}

const body = {
  driverName: 'Ada',
  licensePlate: 'X-1',
  truckType: 'solo',
  requestedFrom: '2026-12-01T08:00:00Z',
  requestedUntil: '2026-12-01T10:00:00Z',
};

let handlers: ReturnType<typeof createRequestHandlers>;
const pendingId = seedRequests.find((r) => r.status === 'pending')!.id;
const finalId = seedRequests.find((r) => r.status === 'rejected')!.id;

beforeEach(() => {
  handlers = createRequestHandlers(
    createParkingRequestService(
      new InMemoryParkingRequestRepository(seedRequests),
      new InMemoryParkingSpotRepository(seedSpots),
      new InMemorySpotReservationRepository(seedReservations),
    ),
  );
});

describe('request routes', () => {
  it('GET list returns 200 with an array', async () => {
    const res = await handlers.list(fakeRequest({}), context);
    expect(res.status).toBe(200);
    expect(res.jsonBody).toHaveLength(seedRequests.length);
  });

  it('GET unknown id returns 404 NOT_FOUND', async () => {
    const res = await handlers.get(fakeRequest({ params: { id: 'nope' } }), context);
    expect(res.status).toBe(404);
    expect(res.jsonBody).toEqual({ code: 'NOT_FOUND', message: 'Parking request not found' });
  });

  it('POST creates and returns 201', async () => {
    const res = await handlers.create(fakeRequest({ body }), context);
    expect(res.status).toBe(201);
    expect(res.jsonBody).toMatchObject({ ...body, status: 'pending' });
  });

  it('POST invalid body returns 400 with details', async () => {
    const res = await handlers.create(
      fakeRequest({ body: { ...body, truckType: 'van' } }),
      context,
    );
    expect(res.status).toBe(400);
    expect(res.jsonBody).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('POST malformed JSON returns 400', async () => {
    const res = await handlers.create(fakeRequest({ rawBody: '{oops' }), context);
    expect(res.status).toBe(400);
    expect(res.jsonBody).toMatchObject({ message: 'Request body must be valid JSON' });
  });

  it('POST with requestedUntil before requestedFrom returns 400', async () => {
    const res = await handlers.create(
      fakeRequest({ body: { ...body, requestedUntil: '2026-12-01T07:00:00Z' } }),
      context,
    );
    expect(res.status).toBe(400);
  });

  it('PATCH approves with a parking spot', async () => {
    const res = await handlers.updateStatus(
      fakeRequest({
        params: { id: pendingId },
        body: { status: 'approved', parkingSpotId: 'spot_a01' },
      }),
      context,
    );
    expect(res.status).toBe(200);
    expect(res.jsonBody).toMatchObject({ status: 'approved', parkingSpotId: 'spot_a01' });
  });

  it('PATCH approve with an unknown spot returns 400', async () => {
    const res = await handlers.updateStatus(
      fakeRequest({
        method: 'PATCH',
        params: { id: pendingId },
        body: { status: 'approved', parkingSpotId: 'spot_nope' },
      }),
      context,
    );
    expect(res.status).toBe(400);
    expect(res.jsonBody).toMatchObject({
      code: 'VALIDATION_ERROR',
      message: 'Parking spot not found',
    });
  });

  it('PATCH approve with a held spot returns 409 SPOT_UNAVAILABLE', async () => {
    const created = await handlers.create(
      fakeRequest({
        method: 'POST',
        body: {
          ...body,
          requestedFrom: '2026-12-04T10:00:00Z',
          requestedUntil: '2026-12-04T11:00:00Z',
        },
      }),
      context,
    );
    const res = await handlers.updateStatus(
      fakeRequest({
        method: 'PATCH',
        params: { id: (created.jsonBody as { id: string }).id },
        body: { status: 'approved', parkingSpotId: 'spot_b01' },
      }),
      context,
    );
    expect(res.status).toBe(409);
    expect(res.jsonBody).toEqual({
      code: 'SPOT_UNAVAILABLE',
      message: 'Spot B-01 is already reserved for part of this time window',
    });
  });

  it('POST with a client-set createdAt returns 400', async () => {
    const res = await handlers.create(
      fakeRequest({ method: 'POST', body: { ...body, createdAt: '2020-01-01T00:00:00Z' } }),
      context,
    );
    expect(res.status).toBe(400);
  });

  it('PATCH approve without a spot returns 400', async () => {
    const res = await handlers.updateStatus(
      fakeRequest({ params: { id: pendingId }, body: { status: 'approved' } }),
      context,
    );
    expect(res.status).toBe(400);
    expect(res.jsonBody).toMatchObject({
      message: 'Parking spot is required to approve a request',
    });
  });

  it('PATCH unknown id returns 404', async () => {
    const res = await handlers.updateStatus(
      fakeRequest({ method: 'PATCH', params: { id: 'nope' }, body: { status: 'rejected' } }),
      context,
    );
    expect(res.status).toBe(404);
  });

  it('PATCH on a final state returns 409', async () => {
    const res = await handlers.updateStatus(
      fakeRequest({ method: 'PATCH', params: { id: finalId }, body: { status: 'checked_in' } }),
      context,
    );
    expect(res.status).toBe(409);
    expect(res.jsonBody).toMatchObject({
      message: 'This request is closed (rejected) and can no longer change',
    });
  });

  it('PATCH with a parkingSpotId on a non-approve status returns 400', async () => {
    const res = await handlers.updateStatus(
      fakeRequest({
        method: 'PATCH',
        params: { id: pendingId },
        body: { status: 'rejected', parkingSpotId: 'spot_a01' },
      }),
      context,
    );
    expect(res.status).toBe(400);
  });

  it.each([{ id: 'parking_x' }, { status: 'approved' }])(
    'POST with client-set %o returns 400',
    async (extra) => {
      const res = await handlers.create(
        fakeRequest({ method: 'POST', body: { ...body, ...extra } }),
        context,
      );
      expect(res.status).toBe(400);
    },
  );

  it('PATCH invalid transition returns 409', async () => {
    const res = await handlers.updateStatus(
      fakeRequest({ params: { id: pendingId }, body: { status: 'checked_out' } }),
      context,
    );
    expect(res.status).toBe(409);
    expect(res.jsonBody).toEqual({
      code: 'INVALID_TRANSITION',
      message: 'Cannot change status from pending to checked out',
    });
  });

  it('DELETE returns 204, then 404', async () => {
    const req = fakeRequest({ params: { id: pendingId } });
    expect((await handlers.remove(req, context)).status).toBe(204);
    expect((await handlers.remove(req, context)).status).toBe(404);
  });

  it('maps unexpected errors to 500 without leaking details', async () => {
    const broken = createRequestHandlers({
      ...createParkingRequestService(
        new InMemoryParkingRequestRepository(),
        new InMemoryParkingSpotRepository(),
        new InMemorySpotReservationRepository(),
      ),
      list: async () => {
        throw new Error('db password is hunter2');
      },
    });
    const res = await broken.list(fakeRequest({}), context);
    expect(res.status).toBe(500);
    expect(res.jsonBody).toEqual({
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong. Please try again.',
    });
  });
});
