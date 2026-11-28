import { PARKING_REQUEST_STATUSES } from '@truck-parking/shared';
import type { z } from 'zod';

const LABELS: Record<string, string> = {
  driverName: 'Driver name',
  licensePlate: 'License plate',
  truckType: 'Truck type',
  requestedFrom: 'Requested from',
  requestedUntil: 'Requested until',
  id: 'Id',
  createdAt: 'Created at',
  note: 'Note',
  status: 'Status',
  parkingSpotId: 'Parking spot',
  from: 'From',
  until: 'Until',
  zone: 'Zone',
  available: 'Availability',
};

const REQUIRED_OVERRIDES: Record<string, string> = {
  parkingSpotId: 'Parking spot is required to approve a request',
};

const NEVER_OVERRIDES: Record<string, string> = {
  parkingSpotId: 'Parking spot can only be set when approving',
};

const FORMAT_MESSAGES: Record<string, string> = {
  driverName: "Driver name can only contain letters, spaces and . ' -",
  licensePlate: 'License plate can only contain letters, digits, spaces and hyphens',
};

const DATE_EXAMPLE = '2026-12-01T10:00:00Z';

const sentenceCase = (key: string) => {
  const words = key
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};
const labelOf = (key: string) => LABELS[key] ?? sentenceCase(key);

function joinLabels(labels: string[]): string {
  return labels.length < 2
    ? labels.join('')
    : `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}`;
}

const isMissingKey = (input: unknown, key: string) =>
  typeof input === 'object' && input !== null && !(key in input);

const characters = (count: unknown) => `${String(count)} character${count === 1 ? '' : 's'}`;

export function formatIssue(issue: z.core.$ZodIssue): string {
  const key = String(issue.path.at(-1) ?? '');
  const label = labelOf(key);
  switch (issue.code) {
    case 'invalid_type':
      if (issue.path.length === 0) return 'Request body must be a JSON object';
      if (issue.expected === 'never') return NEVER_OVERRIDES[key] ?? `${label} cannot be set`;
      if (issue.input === undefined) return REQUIRED_OVERRIDES[key] ?? `${label} is required`;
      return `${label} must be ${issue.expected === 'string' ? 'text' : `a ${issue.expected}`}`;
    case 'too_small':
      if (typeof issue.input === 'string' && issue.input.trim() === '') {
        return REQUIRED_OVERRIDES[key] ?? `${label} is required`;
      }
      if (Number(issue.minimum) > 1)
        return `${label} must be at least ${characters(issue.minimum)}`;
      return REQUIRED_OVERRIDES[key] ?? `${label} is required`;
    case 'too_big':
      return `${label} must be at most ${characters(issue.maximum)}`;
    case 'invalid_value':
      if (issue.input === undefined) return `${label} is required`;
      return `${label} must be one of: ${issue.values.join(', ')}`;
    case 'invalid_union':
      if (isMissingKey(issue.input, key)) return `${label} is required`;
      return `${label} must be one of: ${PARKING_REQUEST_STATUSES.join(', ')}`;
    case 'invalid_format':
      if (issue.format === 'datetime') {
        return `${label} must be a valid date and time with timezone, e.g. ${DATE_EXAMPLE}`;
      }
      return FORMAT_MESSAGES[key] ?? `${label} is not valid`;
    case 'unrecognized_keys':
      return `${joinLabels(issue.keys.map(labelOf))} cannot be set`;
    case 'custom':
      return issue.message;
    default:
      return `${label} is not valid`;
  }
}
