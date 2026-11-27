import type { ParkingRequestStatus } from '@truck-parking/shared';
import { StyleSheet, Text, View } from 'react-native';
import { STATUS_DESCRIPTIONS, STATUS_LABELS } from '@/constants/labels';
import { radii, spacing, statusColors, typography } from '@/constants/theme';

interface StatusBannerProps {
  status: ParkingRequestStatus;
}

export function StatusBanner({ status }: StatusBannerProps) {
  const { bg, text } = statusColors[status];

  return (
    <View style={[styles.banner, { backgroundColor: bg }]}>
      <Text style={[styles.overline, { color: text }]}>STATUS</Text>
      <Text style={[styles.status, { color: text }]}>{STATUS_LABELS[status]}</Text>
      <Text style={[styles.description, { color: text }]}>{STATUS_DESCRIPTIONS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: radii.card, padding: spacing.lg, gap: spacing.xs },
  overline: typography.overline,
  status: typography.display,
  description: typography.body,
});
