import type { ParkingRequest } from '@truck-parking/shared';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBadge } from '@/components/StatusBadge/StatusBadge';
import { TRUCK_TYPE_LABELS } from '@/constants/labels';
import { colors, radii, spacing, typography } from '@/constants/theme';
import { formatDateTime } from '@/lib/format';

type RequestCardProps = {
  request: ParkingRequest;
  onPress?: (id: string) => void;
};

export function RequestCard({ request, onPress }: RequestCardProps) {
  const { id, driverName, licensePlate, truckType, parkingSpotId, status } = request;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={!onPress}
      onPress={() => onPress?.(id)}
      style={styles.card}
    >
      <View style={styles.row}>
        <Text style={styles.name}>{driverName}</Text>
        <StatusBadge status={status} />
      </View>
      <View style={styles.meta}>
        <View style={styles.plate}>
          <Text style={styles.plateText}>{licensePlate}</Text>
        </View>
        <Text style={styles.truck}>{TRUCK_TYPE_LABELS[truckType]}</Text>
        {parkingSpotId ? <Text style={styles.spot}>Spot {parkingSpotId}</Text> : null}
      </View>
      <Text style={styles.time}>
        {formatDateTime(request.requestedFrom)} → {formatDateTime(request.requestedUntil)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { ...typography.heading, color: colors.text, flexShrink: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  plate: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  plateText: { ...typography.label, fontSize: 15, fontWeight: '700', color: colors.text },
  truck: { ...typography.label, fontWeight: '400', color: colors.text2 },
  spot: { ...typography.label, fontWeight: '600', color: colors.text2 },
  time: { ...typography.label, fontWeight: '400', color: colors.text2 },
});
