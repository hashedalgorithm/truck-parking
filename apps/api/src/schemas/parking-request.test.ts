import { describe, expect, it } from 'vitest';
import { ValidationError } from '../errors';
import { createParkingRequestSchema, updateStatusSchema } from './parking-request';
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

describe('validation messages', () => {
  const messageFor = (schema: Parameters<typeof parseInput>[0], body: unknown) => {
    try {
      parseInput(schema, body);
    } catch (error) {
      return error instanceof ValidationError ? error : undefined;
    }
    return undefined;
  };

  it.each([
    [{ ...valid, driverName: undefined }, 'Driver name is required'],
    [{ ...valid, licensePlate: '  ' }, 'License plate is required'],
    [{ ...valid, truckType: undefined }, 'Truck type is required'],
    [{ ...valid, driverName: 5 }, 'Driver name must be text'],
    [{ ...valid, truckType: 'van' }, 'Truck type must be one of: solo, semi, tanker'],
    [
      { ...valid, requestedFrom: 'tomorrow' },
      'Requested from must be a valid ISO 8601 date and time',
    ],
    [{ ...valid, id: 'x', status: 'approved' }, 'Id, Status cannot be set'],
    ['nope', 'Request body must be a JSON object'],
  ])('create: %j -> %s', (body, message) => {
    expect(messageFor(createParkingRequestSchema, body)?.message).toBe(message);
  });

  it.each([
    [{ status: 'approved' }, 'Select a parking spot to approve this request'],
    [
      { status: 'done' },
      'Status must be one of: pending, approved, rejected, checked in, checked out',
    ],
    [{ status: 'rejected', parkingSpotId: 'a' }, 'Parking spot cannot be set'],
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
