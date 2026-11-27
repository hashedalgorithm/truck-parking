import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/BottomSheet/BottomSheet';
import { Button } from '@/components/ui/Button/Button';
import { Dialog } from '@/components/ui/Dialog/Dialog';
import { colors, spacing, typography } from '@/constants/theme';
import { useParkingSpots, useWindowSpots } from '@/hooks/useParkingSpots';
import { useLayout } from '@/hooks/useLayout';
import { useDetail } from '../../hooks/useDetail';
import { SpotPicker } from '../SpotPicker/SpotPicker';

const REQUIRED_MESSAGE = 'Select a parking spot.';

export function ApproveSheet() {
  const { request, dialog, isUpdating, spotError, closeDialog, submit } = useDetail();
  const { isWide } = useLayout();
  const Surface = isWide ? Dialog : BottomSheet;
  const { data: allSpots } = useParkingSpots();
  const [zone, setZone] = useState<string>();
  const windowSpots = useWindowSpots(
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

  return (
    <Surface visible={dialog === 'approve'} onClose={close}>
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
        error={error ?? spotError}
      />
      <View style={styles.actions}>
        <Button label="Cancel" variant="secondary" onPress={close} style={styles.action} />
        <Button label="Approve" loading={isUpdating} onPress={confirm} style={styles.action} />
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.heading, color: colors.text },
  message: { ...typography.body, color: colors.text2 },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
});
