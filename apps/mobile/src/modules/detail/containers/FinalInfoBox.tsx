import type { ParkingRequestStatus } from '@truck-parking/shared';
import { Info } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { STATUS_LABELS } from '@/constants/labels';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

interface FinalInfoBoxProps {
  status: ParkingRequestStatus;
}

export function FinalInfoBox({ status }: FinalInfoBoxProps) {
  return (
    <View style={styles.box}>
      <Info size={sizes.iconSm} color={colors.text2} />
      <Text style={styles.text}>
        This request is {STATUS_LABELS[status].toLowerCase()}. It is final and has no further
        actions.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.card,
    backgroundColor: colors.skeleton,
  },
  text: { ...typography.body, color: colors.text2, flex: 1 },
});
