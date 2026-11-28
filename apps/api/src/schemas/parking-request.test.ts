import { describe, expect, it } from 'vitest';
import { ValidationError } from '../errors';
import { createParkingRequestSchema, updateStatusSchema } from './parking-request';
import { spotQuerySchema } from './parking-spot';
import { parseInput } from './parse';

const valid = {
  driverName: 'Ada',
  licensePlate: 'X-1',
  truckType: 'tanker',
  requestedFrom: '2026-12-01T08:00:00Z',
  requestedUntil: '2026-12-01T10:00:00Z',
};

describe('createParkingRequestSchema', () => {
  it('accepts a valid body', () => {
    expect(parseInput(createParkingRequestSchema, valid)).toEqual(valid);
  });

  it('accepts an empty note', () => {
    expect(parseInput(createParkingRequestSchema, { ...valid, note: '' }).note).toBe('');
  });

  it.each([
    ['missing field', { ...valid, driverName: undefined }],
    ['blank field', { ...valid, licensePlate: '  ' }],
    ['unknown truck type', { ...valid, truckType: 'van' }],
    ['bad date', { ...valid, requestedFrom: 'tomorrow' }],
    ['client-set id', { ...valid, id: 'parking_x' }],
    ['client-set status', { ...valid, status: 'approved' }],
    ['client-set createdAt', { ...valid, createdAt: '2020-01-01T00:00:00Z' }],
    ['not an object', 'nope'],
  ])('rejects %s', (_name, body) => {
    expect(() => parseInput(createParkingRequestSchema, body)).toThrow(ValidationError);
  });
});

describe('updateStatusSchema', () => {
  it('requires parkingSpotId when approving', () => {
    expect(() => parseInput(updateStatusSchema, { status: 'approved' })).toThrow(ValidationError);
    expect(parseInput(updateStatusSchema, { status: 'approved', parkingSpotId: 'A-1' })).toEqual({
      status: 'approved',
      parkingSpotId: 'A-1',
    });
  });

  it('accepts other statuses without a spot and rejects unknown ones', () => {
    expect(parseInput(updateStatusSchema, { status: 'rejected' })).toEqual({ status: 'rejected' });
    expect(() => parseInput(updateStatusSchema, { status: 'done' })).toThrow(ValidationError);
  });
});

const messageFor = (schema: Parameters<typeof parseInput>[0], body: unknown) => {
  try {
    parseInput(schema, body);
  } catch (error) {
    return error instanceof ValidationError ? error : undefined;
  }
  return undefined;
};

describe('validation messages', () => {
  it.each([
    [{ ...valid, driverName: undefined }, 'Driver name is required'],
    [{ ...valid, licensePlate: '  ' }, 'License plate is required'],
    [{ ...valid, truckType: undefined }, 'Truck type is required'],
    [{ ...valid, driverName: 5 }, 'Driver name must be text'],
    [{ ...valid, truckType: 'van' }, 'Truck type must be one of: solo, semi, tanker'],
    [
      { ...valid, requestedFrom: 'tomorrow' },
      'Requested from must be a valid date and time with timezone, e.g. 2026-12-01T10:00:00Z',
    ],
    [{ ...valid, driverName: 'A' }, 'Driver name must be at least 2 characters'],
    [{ ...valid, driverName: 'x'.repeat(81) }, 'Driver name must be at most 80 characters'],
    [{ ...valid, driverName: 'R2-D2' }, "Driver name can only contain letters, spaces and . ' -"],
    [{ ...valid, licensePlate: 'X' }, 'License plate must be at least 2 characters'],
    [{ ...valid, licensePlate: 'ABCDEFGHIJK' }, 'License plate must be at most 10 characters'],
    [
      { ...valid, licensePlate: 'AB#1' },
      'License plate can only contain letters, digits, spaces and hyphens',
    ],
    [{ ...valid, note: 'n'.repeat(501) }, 'Note must be at most 500 characters'],
    [{ ...valid, id: 'x', status: 'approved' }, 'Id and Status cannot be set'],
    [{ ...valid, foo: 1 }, 'Foo cannot be set'],
    [{ ...valid, extraField: 1 }, 'Extra field cannot be set'],
    ['nope', 'Request body must be a JSON object'],
  ])('create: %j -> %s', (body, message) => {
    expect(messageFor(createParkingRequestSchema, body)?.message).toBe(message);
  });

  it.each([
    [{ status: 'approved' }, 'Parking spot is required to approve a request'],
    [
      { status: 'done' },
      'Status must be one of: pending, approved, rejected, checked_in, checked_out',
    ],
    [{ status: 'rejected', parkingSpotId: 'a' }, 'Parking spot can only be set when approving'],
  ])('status: %j -> %s', (body, message) => {
    expect(messageFor(updateStatusSchema, body)?.message).toBe(message);
  });

  it('lists every problem in details and summarizes the first', () => {
    const error = messageFor(createParkingRequestSchema, { driverName: '', licensePlate: '' });
    expect(error?.message).toBe('Driver name is required');
    expect(error?.details?.map((d) => d.path)).toEqual([
      'driverName',
      'licensePlate',
      'truckType',
      'requestedFrom',
      'requestedUntil',
    ]);
  });
});

describe('issue formatting', () => {
  const badInputs: [Parameters<typeof parseInput>[0], unknown][] = [
    [createParkingRequestSchema, {}],
    [createParkingRequestSchema, { ...valid, driverName: 5, licensePlate: '', truckType: 'van' }],
    [createParkingRequestSchema, { ...valid, requestedFrom: 'x', note: 1, id: 'a', zzz: 1 }],
    [createParkingRequestSchema, 'nope'],
    [updateStatusSchema, {}],
    [updateStatusSchema, { status: 'done' }],
    [updateStatusSchema, { status: 'approved', parkingSpotId: 5 }],
    [updateStatusSchema, { status: 'rejected', parkingSpotId: 'a' }],
    [spotQuerySchema, { available: 'maybe', from: 'x', zone: '' }],
    [spotQuerySchema, { from: '2026-12-04T10:00:00Z' }],
    [spotQuerySchema, { from: '2026-12-04T10:00:00Z', until: '2026-12-04T09:00:00Z' }],
  ];
  const zodPhrases = /invalid|expected|too small|unrecognized|iso 8601|discriminator/i;

  it('only meets issue codes the formatter handles explicitly', () => {
    const handled = [
      'invalid_type',
      'too_small',
      'invalid_value',
      'invalid_union',
      'invalid_format',
      'unrecognized_keys',
      'custom',
    ];
    const codes = badInputs.flatMap(([schema, body]) => {
      const result = schema.safeParse(body, { reportInput: true });
      return result.success ? [] : result.error.issues.map((issue) => issue.code);
    });
    expect(codes.filter((code) => !handled.includes(code))).toEqual([]);
  });

  it('never leaks raw zod wording into messages', () => {
    badInputs.forEach(([schema, body]) => {
      const error = messageFor(schema, body);
      expect(error).toBeDefined();
      [error?.message, ...(error?.details ?? []).map((d) => d.message)].forEach((message) =>
        expect(message).not.toMatch(zodPhrases),
      );
    });
  });
});
