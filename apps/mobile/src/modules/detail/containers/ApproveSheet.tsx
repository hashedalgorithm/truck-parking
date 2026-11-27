import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { colors, spacing, typography } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import { useGetParkingSpots, useGetWindowSpots } from '@/api/queries';
import type { ParkingRequest } from '@truck-parking/shared';
import type { StatusActions } from '@/modules/detail/hooks/useStatusActions';
import { SpotPicker } from '@/modules/detail/containers/SpotPicker';

const REQUIRED_MESSAGE = 'Select a parking spot.';

interface ApproveSheetProps {
  request: ParkingRequest;
  actions: StatusActions;
}

export function ApproveSheet({ request, actions }: ApproveSheetProps) {
  const { dialog, isUpdating, approveError, closeDialog, submit } = actions;
  const { isWide } = useLayout();
  const { data: allSpots } = useGetParkingSpots();
  const [zone, setZone] = useState<string>();
  const windowSpots = useGetWindowSpots(
    { from: request.requestedFrom, until: request.requestedUntil, zone },
    dialog === 'approve',
  );
  const zones = [...new Set((allSpots ?? []).map((spot) => spot.zone))].sort();
  const [pickedId, setPickedId] = useState<string>();
  const spotId = windowSpots.data?.some((spot) => spot.id === pickedId && spot.available)
    ? pickedId
    : undefined;
  const [error, setError] = useState<string>();

  const confirm = () => {
    if (!spotId) return setError(REQUIRED_MESSAGE);
    submit({ status: 'approved', parkingSpotId: spotId });
  };

  const close = () => {
    setPickedId(undefined);
    setZone(undefined);
    setError(undefined);
    closeDialog();
  };

  const select = (id: string) => {
    setPickedId(id);
    setError(undefined);
  };

  const content = (
    <>
      <Text style={styles.title}>Approve request</Text>
      <Text style={styles.message}>
        Choose a parking spot for {request.driverName} ({request.licensePlate}). It is required to
        approve.
      </Text>
      <SpotPicker
        spots={windowSpots.data}
        isPending={windowSpots.isPending}
        isError={windowSpots.isError}
        onRetry={() => void windowSpots.refetch()}
        zones={zones}
        zone={zone}
        onZoneChange={setZone}
        selectedId={spotId}
        onSelect={select}
        error={error ?? approveError}
      />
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
