import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/BottomSheet/BottomSheet';
import { Dialog } from '@/components/ui/Dialog/Dialog';
import { Button } from '@/components/ui/Button/Button';
import { Input } from '@/components/ui/Input/Input';
import { colors, spacing, typography } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import { useDetail } from '../../hooks/useDetail';

const REQUIRED_MESSAGE = 'Parking spot is required.';

export function ApproveSheet() {
  const { request, dialog, isUpdating, closeDialog, submit } = useDetail();
  const { isWide } = useLayout();
  const Surface = isWide ? Dialog : BottomSheet;
  const [spot, setSpot] = useState('');
  const [error, setError] = useState<string>();

  const confirm = () => {
    const parkingSpotId = spot.trim();
    if (!parkingSpotId) return setError(REQUIRED_MESSAGE);
    submit({ status: 'approved', parkingSpotId });
  };

  const close = () => {
    setSpot('');
    setError(undefined);
    closeDialog();
  };

  const handleChange = (text: string) => {
    setSpot(text);
    setError(undefined);
  };

  return (
    <Surface visible={dialog === 'approve'} onClose={close}>
      <Text style={styles.title}>Approve request</Text>
      <Text style={styles.message}>
        Assign a parking spot for {request.driverName} ({request.licensePlate}). It is required to
        approve.
      </Text>
      <Input
        label="Parking spot ID"
        value={spot}
        onChangeText={handleChange}
        placeholder="e.g. B-12"
        autoCapitalize="characters"
        error={error}
        editable={!isUpdating}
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
