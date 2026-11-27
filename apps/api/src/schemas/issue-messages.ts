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
  parkingSpotId: 'Select a parking spot to approve this request',
};

const humanize = (value: unknown) => String(value).replace(/_/g, ' ');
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

export function formatIssue(issue: z.core.$ZodIssue): string {
  const key = String(issue.path.at(-1) ?? '');
  const label = labelOf(key);
  switch (issue.code) {
    case 'invalid_type':
      if (issue.path.length === 0) return 'Request body must be a JSON object';
      if (issue.input === undefined) return REQUIRED_OVERRIDES[key] ?? `${label} is required`;
      return `${label} must be ${issue.expected === 'string' ? 'text' : `a ${issue.expected}`}`;
    case 'too_small':
      return REQUIRED_OVERRIDES[key] ?? `${label} is required`;
    case 'invalid_value':
      if (issue.input === undefined) return `${label} is required`;
      return `${label} must be one of: ${issue.values.map(humanize).join(', ')}`;
    case 'invalid_union':
      if (isMissingKey(issue.input, key)) return `${label} is required`;
      return `${label} must be one of: ${PARKING_REQUEST_STATUSES.map(humanize).join(', ')}`;
    case 'invalid_format':
      return `${label} must be a valid date and time`;
    case 'unrecognized_keys':
      return `${joinLabels(issue.keys.map(labelOf))} cannot be set`;
    case 'custom':
      return issue.message;
    default:
      return `${label} is not valid`;
  }
}
