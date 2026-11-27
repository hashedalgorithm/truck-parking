import type {
  ParkingRequest,
  ParkingRequestStatus,
  UpdateStatusInput,
} from '@truck-parking/shared';
import type { ToastTone } from '@/components/ui/Toast/Toast';

export type DialogKind = 'approve' | 'reject' | 'check_out';

export type ToastState = { tone: ToastTone; message: string };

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
