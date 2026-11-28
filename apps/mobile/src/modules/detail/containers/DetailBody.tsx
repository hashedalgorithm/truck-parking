import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { requestKeys } from '@/api/queryKeys';
import { useDeleteRequest } from '@/api/queries';
import { useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Toast } from '@/components/ui/Toast';
import { layout, spacing } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import type { ParkingRequest } from '@truck-parking/shared';
import { useStatusActions } from '@/modules/detail/hooks/useStatusActions';
import { ActionButtons } from '@/modules/detail/containers/ActionButtons';
import { ActionBar } from '@/modules/detail/containers/ActionBar';
import { ActionsCard } from '@/modules/detail/containers/ActionsCard';
import { ApproveSheet } from '@/modules/detail/containers/ApproveSheet';
import { ConfirmActionDialog } from '@/modules/detail/containers/ConfirmActionDialog';
import { DetailsCard } from '@/modules/detail/containers/DetailsCard';
import { FinalInfoBox } from '@/modules/detail/containers/FinalInfoBox';
import { StatusBanner } from '@/modules/detail/containers/StatusBanner';
import { Button } from '@/components/ui/Button';

interface DetailBodyProps {
  request: ParkingRequest;
}

export function DetailBody({ request }: DetailBodyProps) {
  const actions = useStatusActions(request);
  const { allowedActions, toast, dismissToast } = actions;
  const { isWide } = useLayout();
  const isFinal = allowedActions.length === 0;
  const router = useRouter();
  const remove = useDeleteRequest();
  const queryClient = useQueryClient();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const confirmDelete = () =>
    remove.mutate(request.id, {
      onSuccess: () => {
        router.replace({ pathname: '/', params: { notice: 'deleted' } });
        const queryKey = requestKeys.detail(request.id);
        void queryClient
          .cancelQueries({ queryKey })
          .then(() => queryClient.removeQueries({ queryKey }));
      },
    });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={[styles.content, isWide && styles.contentWide]}>
        <StatusBanner status={request.status} />
        <DetailsCard request={request} />
        {isFinal ? <FinalInfoBox status={request.status} /> : null}
        {isWide && !isFinal ? (
          <ActionsCard>
            <ActionButtons actions={actions} />
          </ActionsCard>
        ) : null}
        <Button
          label="Delete request"
          variant="dangerOutline"
          onPress={() => setConfirmingDelete(true)}
        />
      </ScrollView>
      {isWide || isFinal ? null : (
        <ActionBar>
          <ActionButtons actions={actions} />
        </ActionBar>
      )}
      {toast ? (
        <View style={isWide ? styles.toastWide : styles.toast}>
          <Toast tone={toast.tone} message={toast.message} onDismiss={dismissToast} />
        </View>
      ) : null}
      <ApproveSheet request={request} actions={actions} />
      <ConfirmActionDialog request={request} actions={actions} />
      <ConfirmDialog
        visible={confirmingDelete}
        destructive
        title="Delete this request?"
        message={`The request from ${request.driverName} (${request.licensePlate}) will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete"
        loading={remove.isPending}
        error={remove.error?.message}
        onConfirm={confirmDelete}
        onCancel={() => {
          setConfirmingDelete(false);
          remove.reset();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 0 },
  content: { padding: spacing.lg, gap: spacing.lg },
  contentWide: {
    width: '100%',
    maxWidth: layout.detailMaxWidth + spacing.xl * 2,
    paddingHorizontal: spacing.xl,
    paddingTop: 0,
  },
  toast: { position: 'absolute', top: 0, left: spacing.lg, right: spacing.lg },
  toastWide: { position: 'absolute', top: spacing.lg, right: spacing.xl, width: layout.toastWidth },
});
