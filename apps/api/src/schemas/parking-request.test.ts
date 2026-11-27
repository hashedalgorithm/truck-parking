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
