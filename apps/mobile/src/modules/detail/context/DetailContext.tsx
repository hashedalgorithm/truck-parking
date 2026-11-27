import {
  getAllowedTransitions,
  type ParkingRequest,
  type ParkingRequestStatus,
  type UpdateStatusInput,
} from '@truck-parking/shared';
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
  toast: ToastState | null;
  openAction: (target: ParkingRequestStatus) => void;
  closeDialog: () => void;
  submit: (input: UpdateStatusInput) => void;
  dismissToast: () => void;
};

export const DetailContext = createContext<DetailContextValue | null>(null);

type DetailProviderProps = { request: ParkingRequest; children: ReactNode };

export function DetailProvider({ request, children }: DetailProviderProps) {
  const { mutate, isPending, isError, variables } = useUpdateStatus(request.id);
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const submit = useCallback(
    (input: UpdateStatusInput) => {
      mutate(input, {
        onSuccess: (updated) => {
          setDialog(null);
          setToast({ tone: 'success', message: successMessage(updated) });
        },
        onError: (error) => {
          setDialog(null);
          setToast({ tone: 'error', message: failureMessage(error) });
        },
      });
    },
    [mutate],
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

  const closeDialog = useCallback(() => setDialog(null), []);
  const dismissToast = useCallback(() => setToast(null), []);

  const value = useMemo<DetailContextValue>(
    () => ({
      request,
      allowedActions: getAllowedTransitions(request.status),
      dialog,
      isUpdating: isPending,
      pendingStatus: isPending && variables ? variables.status : null,
      failedInput: isError && variables ? variables : null,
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
