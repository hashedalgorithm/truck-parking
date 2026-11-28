import type { ParkingRequestStatus } from '@truck-parking/shared';

export type ActionConfig = {
  label: string;
  verb: string;
  variant: 'primary' | 'secondary' | 'dangerOutline';
};

export function actionFor(target: ParkingRequestStatus): ActionConfig {
  switch (target) {
    case 'approved':
      return { label: 'Approve', verb: 'approve', variant: 'primary' };
    case 'rejected':
      return { label: 'Reject', verb: 'reject', variant: 'dangerOutline' };
    case 'checked_in':
      return { label: 'Check in', verb: 'check in', variant: 'primary' };
    case 'checked_out':
      return { label: 'Check out', verb: 'check out', variant: 'secondary' };
    case 'pending':
      return { label: 'Reopen', verb: 'reopen', variant: 'secondary' };
  }
}
