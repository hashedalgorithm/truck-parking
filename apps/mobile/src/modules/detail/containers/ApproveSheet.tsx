import { StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { colors, spacing, typography } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import { useSpotSelection } from '@/modules/detail/hooks/useSpotSelection';
import type { ParkingRequest } from '@truck-parking/shared';
import type { StatusActions } from '@/modules/detail/hooks/useStatusActions';
import { SpotPicker } from '@/modules/detail/containers/SpotPicker';

interface ApproveSheetProps {
  request: ParkingRequest;
  actions: StatusActions;
}

export function ApproveSheet({ request, actions }: ApproveSheetProps) {
  const { dialog, isUpdating, approveError, closeDialog, submit } = actions;
  const { isWide } = useLayout();
  const selection = useSpotSelection(request, dialog === 'approve');

  const confirm = () => {
    const parkingSpotId = selection.validate();
    if (parkingSpotId) submit({ status: 'approved', parkingSpotId });
  };

  const close = () => {
    selection.reset();
    closeDialog();
  };

  const content = (
    <>
      <Text style={styles.title}>Approve request</Text>
      <Text style={styles.message}>
        Choose a parking spot for {request.driverName} ({request.licensePlate}). It is required to
        approve.
      </Text>
      <SpotPicker selection={selection} error={approveError} />
      <View style={styles.actions}>
        <Button label="Cancel" variant="secondary" onPress={close} style={styles.action} />
        <Button label="Approve" loading={isUpdating} onPress={confirm} style={styles.action} />
      </View>
    </>
  );
  const visible = dialog === 'approve';

  return isWide ? (
    <Dialog label="Approve request" visible={visible} onClose={close}>
      {content}
    </Dialog>
  ) : (
    <BottomSheet visible={visible} onClose={close}>
      {content}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.text },
  message: { ...typography.body, color: colors.text2 },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1, minWidth: 0 },
});
