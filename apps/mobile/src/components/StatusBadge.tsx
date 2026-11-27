import type { ParkingRequestStatus } from '@truck-parking/shared';
import { StyleSheet, Text, View } from 'react-native';
import { STATUS_LABELS } from '@/constants/labels';
import { radii, spacing, statusColors, typography } from '@/constants/theme';

interface StatusBadgeProps {
  status: ParkingRequestStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { bg, text } = statusColors[status];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: text }]}>{STATUS_LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  label: typography.labelStrong,
});
