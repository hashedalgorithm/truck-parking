import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useSpotLabel } from '@/api/queries';
import type { ParkingRequest } from '@truck-parking/shared';
import type { StatusActions } from '@/modules/detail/hooks/useStatusActions';

interface ConfirmActionDialogProps {
  request: ParkingRequest;
  actions: StatusActions;
}

export function ConfirmActionDialog({ request, actions }: ConfirmActionDialogProps) {
  const { dialog, isUpdating, closeDialog, submit } = actions;
  const spotLabel = useSpotLabel(request.parkingSpotId);
  const who = `${request.driverName} (${request.licensePlate})`;

  if (dialog === 'reject') {
    return (
      <ConfirmDialog
        visible
        destructive
        title="Reject this request?"
        message={`The request from ${who} will be rejected. This is final and cannot be undone.`}
        confirmLabel="Reject"
        loading={isUpdating}
        onConfirm={() => submit({ status: 'rejected' })}
        onCancel={closeDialog}
      />
    );
  }
  if (dialog === 'check_out') {
    return (
      <ConfirmDialog
        visible
        title="Check out this truck?"
        message={`${who} will be checked out of spot ${spotLabel ?? '-'}. This is final and cannot be undone.`}
        confirmLabel="Check out"
        loading={isUpdating}
        onConfirm={() => submit({ status: 'checked_out' })}
        onCancel={closeDialog}
      />
    );
  }
  return null;
}
