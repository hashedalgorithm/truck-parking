import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { useSpotLabel } from '@/hooks/useParkingSpots';
import { useDetail } from '../../hooks/useDetail';

export function ConfirmActionDialog() {
  const { request, dialog, isUpdating, closeDialog, submit } = useDetail();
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
