import { isSpotUnavailable } from '@/api/errors';
import { useGetParkingSpots, useUpdateRequestStatus } from '@/api/queries';
import {
  getAllowedTransitions,
  type ParkingRequest,
  type ParkingRequestStatus,
  type UpdateStatusInput,
} from '@truck-parking/shared';
import { useCallback, useState } from 'react';
import type { DialogKind, ToastState } from '@/modules/detail/types';
import { failureMessage, successMessage } from '@/modules/detail/utils/messages';

export type StatusActions = ReturnType<typeof useStatusActions>;

export function useStatusActions(request: ParkingRequest) {
  const { mutate, reset, isPending, isError, error, variables } = useUpdateRequestStatus(
    request.id,
  );
  const { data: spots } = useGetParkingSpots();
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const submit = useCallback(
    (input: UpdateStatusInput) => {
      mutate(input, {
        onSuccess: (updated) => {
          setDialog(null);
          const label = spots?.find((spot) => spot.id === updated.parkingSpotId)?.label;
          setToast({ tone: 'success', message: successMessage(updated, label) });
        },
        onError: (failure) => {
          if (isSpotUnavailable(failure)) return;
          setDialog(null);
          setToast({ tone: 'error', message: failureMessage(failure) });
        },
      });
    },
    [mutate, spots],
  );

  const openAction = (target: ParkingRequestStatus) => {
    switch (target) {
      case 'approved':
        return setDialog('approve');
      case 'rejected':
        return setDialog('reject');
      case 'checked_out':
        return setDialog('check_out');
      default:
        return submit({ status: target });
    }
  };

  const closeDialog = () => {
    setDialog(null);
    reset();
  };

  return {
    allowedActions: getAllowedTransitions(request.status),
    dialog,
    isUpdating: isPending,
    pendingStatus: isPending && variables ? variables.status : null,
    failedInput: isError && variables && !isSpotUnavailable(error) ? variables : null,
    spotError: isError && isSpotUnavailable(error) ? error.message : undefined,
    toast,
    openAction,
    closeDialog,
    submit,
    dismissToast: useCallback(() => setToast(null), []),
  };
}
