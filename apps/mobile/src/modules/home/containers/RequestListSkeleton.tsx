import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { colors, radii, spacing, typography } from '@/constants/theme';

const PLACEHOLDER_COUNT = 4;

export function RequestListSkeleton() {
  return (
    <View style={styles.container}>
      <View style={styles.status}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.statusText}>Loading requests...</Text>
      </View>
      {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.row}>
            <Skeleton width="42%" height={16} />
            <Skeleton width={76} height={22} radius={radii.pill} />
          </View>
          <Skeleton width={84} height={20} />
          <Skeleton width="64%" height={14} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.lg, gap: spacing.md },
  status: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.md },
  statusText: { ...typography.body, color: colors.text2 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
