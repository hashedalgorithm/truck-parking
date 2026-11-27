import { requestKeys } from '@/api/queryKeys';
import { useGetParkingSpots, useUpdateRequestStatus } from '@/api/queries';
import { useQueryClient } from '@tanstack/react-query';
import {
  getAllowedTransitions,
  type ParkingRequest,
  type ParkingRequestStatus,
  type UpdateStatusInput,
} from '@truck-parking/shared';
import { useCallback, useState } from 'react';
import type { DialogKind, ToastState } from '@/modules/detail/types';
import { successMessage } from '@/modules/detail/utils/messages';

export type StatusActions = ReturnType<typeof useStatusActions>;

export function useStatusActions(request: ParkingRequest) {
  const { mutate, reset, isPending, isError, error, variables } = useUpdateRequestStatus(
    request.id,
  );
  const { data: spots } = useGetParkingSpots();
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const allowedActions = getAllowedTransitions(request.status);

  const submit = useCallback(
    (input: UpdateStatusInput) => {
      mutate(input, {
        onSuccess: (updated) => {
          setDialog(null);
          const label = spots?.find((spot) => spot.id === updated.parkingSpotId)?.label;
          setToast({ tone: 'success', message: successMessage(updated, label) });
        },
        onError: (failure, failed) => {
          if (failed.status === 'approved') return;
          setDialog(null);
          setToast({ tone: 'error', message: failure.message });
        },
        onSettled: (_updated, failure, failed) => {
          if (!failure || failed.status !== 'approved') return;
          const fresh = queryClient.getQueryData<ParkingRequest>(requestKeys.detail(request.id));
          if (!fresh || getAllowedTransitions(fresh.status).includes('approved')) return;
          setDialog(null);
          setToast({ tone: 'error', message: failure.message });
          reset();
        },
      });
    },
    [mutate, reset, spots, queryClient, request.id],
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
    allowedActions,
    dialog,
    isUpdating: isPending,
    pendingStatus: isPending && variables ? variables.status : null,
    failedInput: isError && variables && variables.status !== 'approved' ? variables : null,
    approveError: isError && variables?.status === 'approved' ? error.message : undefined,
    toast,
    openAction,
    closeDialog,
    submit,
    dismissToast: useCallback(() => setToast(null), []),
  };
}
