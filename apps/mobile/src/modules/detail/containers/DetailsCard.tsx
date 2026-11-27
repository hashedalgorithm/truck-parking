import type { ParkingRequest } from '@truck-parking/shared';
import { StyleSheet, Text, View } from 'react-native';
import { TRUCK_TYPE_NAMES } from '@/constants/labels';
import { colors, radii, spacing, typography } from '@/constants/theme';
import { useSpotLabel } from '@/hooks/useParkingSpots';
import { formatFullDateTime } from '@/lib/format';

interface DetailsCardProps {
  request: ParkingRequest;
}

interface RowProps {
  label: string;
  value: string;
  muted?: boolean;
  last?: boolean;
}

function Row({ label, value, muted = false, last = false }: RowProps) {
  return (
    <View style={[styles.row, !last && styles.divider]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, muted && styles.muted]}>{value}</Text>
    </View>
  );
}

export function DetailsCard({ request }: DetailsCardProps) {
  const spotLabel = useSpotLabel(request.parkingSpotId);

  return (
    <View style={styles.card}>
      <Row label="Driver" value={request.driverName} />
      <Row label="Licence plate" value={request.licensePlate} />
      <Row label="Truck type" value={TRUCK_TYPE_NAMES[request.truckType]} />
      <Row label="Requested from" value={formatFullDateTime(request.requestedFrom)} />
      <Row label="Requested until" value={formatFullDateTime(request.requestedUntil)} />
      <Row label="Parking spot" value={spotLabel ?? 'Not assigned'} muted={!spotLabel} />
      <Row label="Request ID" value={request.id} last />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    paddingHorizontal: spacing.lg,
  },
  row: { flexDirection: 'row', paddingVertical: spacing.md, gap: spacing.md },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { ...typography.meta, color: colors.text2, flex: 2 },
  value: { ...typography.body, color: colors.text, flex: 3 },
  muted: { color: colors.text3 },
});
