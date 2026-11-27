import { canTransition, type ParkingRequestStatus } from '@truck-parking/shared';
import { InvalidTransitionError } from '../errors';

export function assertTransition(from: ParkingRequestStatus, to: ParkingRequestStatus): void {
  if (!canTransition(from, to)) {
    throw new InvalidTransitionError(`Cannot change status from '${from}' to '${to}'`);
  }
}
