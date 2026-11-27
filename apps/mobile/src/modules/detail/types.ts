import type { ToastTone } from '@/components/ui/Toast/Toast';

export type DialogKind = 'approve' | 'reject' | 'check_out';

export type ToastState = { tone: ToastTone; message: string };
