import { Pressable, StyleSheet, Text, View } from 'react-native';
import { STATUS_LABELS } from '@/constants/labels';
import { colors, spacing, typography } from '@/constants/theme';
import { useHome } from '../../hooks/useHome';
import type { LoadState, StatusFilter } from '../../types';

export function HomeHeader() {
  const { filter, state, visibleRequests, refresh } = useHome();

  return (
    <View style={styles.row}>
      <View style={styles.titles}>
        <Text style={styles.title}>Parking requests</Text>
        <Text style={styles.subtitle}>{subtitle(state, filter, visibleRequests.length)}</Text>
      </View>
      <Pressable
        accessibilityLabel="Refresh"
        accessibilityRole="button"
        onPress={refresh}
        style={styles.refresh}
      >
        <Text style={styles.refreshIcon}>↻</Text>
      </Pressable>
    </View>
  );
}

function subtitle(state: LoadState, filter: StatusFilter, count: number): string {
  if (state === 'loading') return 'Loading...';
  if (state === 'error') return 'Unable to load';
  if (filter === 'all') return `${count} ${count === 1 ? 'request' : 'requests'}`;
  return `${count} ${STATUS_LABELS[filter].toLowerCase()}`;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  titles: { flex: 1 },
  title: { ...typography.display, color: colors.text },
  subtitle: { ...typography.body, color: colors.text2, marginTop: spacing.xs },
  refresh: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshIcon: { fontSize: 22, color: colors.text },
});
