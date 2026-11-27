import { StyleSheet, View } from 'react-native';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import { colors, radii, spacing } from '@/constants/theme';

const ROW_COUNT = 7;

export function DetailSkeleton() {
  return (
    <View style={styles.container}>
      <Skeleton width="100%" height={104} radius={radii.card} />
      <View style={styles.card}>
        {Array.from({ length: ROW_COUNT }, (_, index) => (
          <Skeleton key={index} width="100%" height={20} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    padding: spacing.lg,
    gap: spacing.xl,
  },
});
