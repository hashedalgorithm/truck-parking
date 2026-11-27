import {
  getAllowedTransitions,
  type ParkingRequest,
  type ParkingRequestStatus,
  type UpdateStatusInput,
} from '@truck-parking/shared';
import { isSpotUnavailable } from '@/api/errors';
import { useParkingSpots } from '@/hooks/useParkingSpots';
import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react';
import { useUpdateStatus } from '../hooks/useUpdateStatus';
import type { DialogKind, ToastState } from '../types';
import { failureMessage, successMessage } from '../utils/messages';

export type DetailContextValue = {
  request: ParkingRequest;
  allowedActions: readonly ParkingRequestStatus[];
  dialog: DialogKind | null;
  isUpdating: boolean;
  pendingStatus: ParkingRequestStatus | null;
  failedInput: UpdateStatusInput | null;
  spotError: string | undefined;
  toast: ToastState | null;
  openAction: (target: ParkingRequestStatus) => void;
  closeDialog: () => void;
  submit: (input: UpdateStatusInput) => void;
  dismissToast: () => void;
};

export const DetailContext = createContext<DetailContextValue | null>(null);

type DetailProviderProps = { request: ParkingRequest; children: ReactNode };

export function DetailProvider({ request, children }: DetailProviderProps) {
  const { mutate, reset, isPending, isError, error, variables } = useUpdateStatus(request.id);
  const { data: spots } = useParkingSpots();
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

  const openAction = useCallback(
    (target: ParkingRequestStatus) => {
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
    },
    [submit],
  );

  const closeDialog = useCallback(() => {
    setDialog(null);
    reset();
  }, [reset]);
  const dismissToast = useCallback(() => setToast(null), []);

  const value = useMemo<DetailContextValue>(
    () => ({
      request,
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
      dismissToast,
    }),
    [
      request,
      dialog,
      isPending,
      isError,
      error,
      variables,
      toast,
      openAction,
      closeDialog,
      dismissToast,
      submit,
    ],
  );

  return <DetailContext.Provider value={value}>{children}</DetailContext.Provider>;
}
