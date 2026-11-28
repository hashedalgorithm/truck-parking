import {
  canTransition,
  getAllowedTransitions,
  type ParkingRequestStatus,
} from '@truck-parking/shared';
import { InvalidTransitionError } from '../errors';

const humanize = (status: string) => status.replace(/_/g, ' ');

export function assertTransition(from: ParkingRequestStatus, to: ParkingRequestStatus): void {
  if (from === to) throw new InvalidTransitionError(`Request is already ${humanize(from)}`);
  if (canTransition(from, to)) return;
  throw new InvalidTransitionError(
    getAllowedTransitions(from).length === 0
      ? `This request is closed (${humanize(from)}) and can no longer change`
      : `Cannot change status from ${humanize(from)} to ${humanize(to)}`,
  );
}
