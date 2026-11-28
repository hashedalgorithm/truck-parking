import type { ParkingRequest } from '@truck-parking/shared';

export type ConfirmCopy = {
  title: string;
  message: string;
  confirmLabel: string;
  destructive: boolean;
};

export function confirmCopy(
  status: 'rejected' | 'checked_out',
  { driverName, licensePlate }: ParkingRequest,
  spotLabel: string | undefined,
): ConfirmCopy {
  const who = `${driverName} (${licensePlate})`;
  return status === 'rejected'
    ? {
        title: 'Reject this request?',
        message: `The request from ${who} will be rejected. This is final and cannot be undone.`,
        confirmLabel: 'Reject',
        destructive: true,
      }
    : {
        title: 'Check out this truck?',
        message: `${who} will be checked out of spot ${spotLabel ?? '-'}. This is final and cannot be undone.`,
        confirmLabel: 'Check out',
        destructive: false,
      };
}
