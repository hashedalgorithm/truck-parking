import { STATUS_LABELS } from '@/constants/labels';
import { interaction } from '@/components/ui/interaction';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import type { UseQueryResult } from '@tanstack/react-query';
import { Plus, RotateCw } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StatusFilter } from '@/modules/home/types';

interface HomeHeaderProps {
  status: UseQueryResult['status'];
  refetch: () => void;
  filter: StatusFilter;
  requestsLength: number;
  onCreate: () => void;
}
export function HomeHeader({ refetch, status, filter, requestsLength, onCreate }: HomeHeaderProps) {
  const { isWide } = useLayout();

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        onPress={onCreate}
        style={(state) => [styles.create, interaction(state)]}
      >
        <Plus size={sizes.iconSm} color={colors.onPrimary} />
        <Text style={styles.createLabel}>New request</Text>
      </Pressable>
      <View style={styles.row}>
        <View style={styles.titles}>
          <Text style={styles.title}>Parking requests</Text>
          <Text style={styles.subtitle}>{subtitle(status, filter, requestsLength)}</Text>
        </View>
        <Pressable
          accessibilityLabel="Refresh"
          accessibilityRole="button"
          hitSlop={(sizes.touchTarget - sizes.iconButton) / 2}
          onPress={refetch}
          style={(state) => [isWide ? styles.refreshWide : styles.refresh, interaction(state)]}
        >
          <RotateCw size={sizes.iconSm} color={colors.text} />
          {isWide ? <Text style={styles.refreshLabel}>Refresh</Text> : null}
        </Pressable>
      </View>
    </View>
  );
}

function subtitle(state: HomeHeaderProps['status'], filter: StatusFilter, count: number): string {
  if (state === 'pending') return 'Loading...';
  if (state === 'error') return 'Unable to load';
  if (filter === 'all') return `${count} ${count === 1 ? 'request' : 'requests'}`;
  return `${count} ${STATUS_LABELS[filter].toLowerCase()}`;
}

const styles = StyleSheet.create({
  header: { paddingTop: spacing.lg, gap: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  titles: { flex: 1 },
  create: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    height: sizes.iconButton,
    paddingHorizontal: spacing.lg,
    marginHorizontal: spacing.lg,
    alignSelf: 'flex-start',
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  createLabel: { ...typography.labelStrong, color: colors.onPrimary },
  title: { ...typography.display, color: colors.text },
  subtitle: { ...typography.body, color: colors.text2, marginTop: spacing.xs },
  refreshWide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: sizes.chip + spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  refreshLabel: { ...typography.labelStrong, color: colors.text },
  refresh: {
    width: sizes.iconButton,
    height: sizes.iconButton,
    borderRadius: sizes.iconButton / 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
