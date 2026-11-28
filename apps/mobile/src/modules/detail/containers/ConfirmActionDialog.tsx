import { useSpotLabel } from '@/api/queries';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import type { StatusActions } from '@/modules/detail/hooks/useStatusActions';
import { confirmCopy } from '@/modules/detail/utils/confirm';
import type { ParkingRequest } from '@truck-parking/shared';

interface ConfirmActionDialogProps {
  request: ParkingRequest;
  actions: StatusActions;
}

export function ConfirmActionDialog({ request, actions }: ConfirmActionDialogProps) {
  const { dialog, isUpdating, closeDialog, submit } = actions;
  const spotLabel = useSpotLabel(request.parkingSpotId);
  const status = dialog === 'reject' ? 'rejected' : dialog === 'check_out' ? 'checked_out' : null;
  if (!status) return null;

  return (
    <ConfirmDialog
      visible
      {...confirmCopy(status, request, spotLabel)}
      loading={isUpdating}
      onConfirm={() => submit({ status })}
      onCancel={closeDialog}
    />
  );
}
