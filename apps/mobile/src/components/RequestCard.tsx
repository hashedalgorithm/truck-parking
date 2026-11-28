import { StatusBadge } from '@/components/StatusBadge';
import { TRUCK_TYPE_LABELS } from '@/constants/labels';
import { interaction } from '@/components/ui/interaction';
import { colors, radii, spacing, typography } from '@/constants/theme';
import { useSpotLabel } from '@/api/queries';
import { formatDateTime } from '@/lib/format';
import type { ParkingRequest } from '@truck-parking/shared';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface RequestCardProps {
  request: ParkingRequest;
  onPress?: (id: string) => void;
  selected?: boolean;
}

export const RequestCard = memo(function RequestCard({
  request,
  onPress,
  selected = false,
}: RequestCardProps) {
  const { id, driverName, licensePlate, truckType, status } = request;
  const spotLabel = useSpotLabel(request.parkingSpotId);

  return (
    <Pressable
      role="button"
      aria-current={selected ? 'true' : undefined}
      disabled={!onPress}
      onPress={() => onPress?.(id)}
      style={(state) => [styles.card, interaction(state, !onPress), selected && styles.selected]}
    >
      <View style={styles.row}>
        <Text numberOfLines={1} style={styles.name}>
          {driverName}
        </Text>
        <StatusBadge status={status} />
      </View>
      <View style={styles.meta}>
        <View style={styles.plate}>
          <Text numberOfLines={1} style={styles.plateText}>
            {licensePlate}
          </Text>
        </View>
        <Text style={styles.truck}>{TRUCK_TYPE_LABELS[truckType]}</Text>
        {spotLabel ? <Text style={styles.spot}>Spot {spotLabel}</Text> : null}
      </View>
      <Text style={styles.time}>
        {formatDateTime(request.requestedFrom)} → {formatDateTime(request.requestedUntil)}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  selected: {
    borderColor: colors.primary,
    borderWidth: 2,
    padding: spacing.lg - 1,
    backgroundColor: colors.primaryBg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  name: { ...typography.heading, color: colors.text, flexShrink: 1 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  plate: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.tag,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  plateText: { ...typography.labelBold, color: colors.text },
  truck: { ...typography.meta, color: colors.text2 },
  spot: { ...typography.labelStrong, color: colors.text2 },
  time: { ...typography.meta, color: colors.text2 },
});
