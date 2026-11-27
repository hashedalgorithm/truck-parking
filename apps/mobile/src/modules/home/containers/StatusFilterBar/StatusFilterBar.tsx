import { PARKING_REQUEST_STATUSES } from '@truck-parking/shared';
import { ScrollView, StyleSheet } from 'react-native';
import { Chip } from '@/components/ui/Chip/Chip';
import { STATUS_LABELS } from '@/constants/labels';
import { spacing } from '@/constants/theme';
import { useHome } from '../../hooks/useHome';
import type { StatusFilter } from '../../types';

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...PARKING_REQUEST_STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] })),
];

export function StatusFilterBar() {
  const { filter, setFilter } = useHome();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {FILTERS.map(({ value, label }) => (
        <Chip
          key={value}
          label={label}
          selected={filter === value}
          onPress={() => setFilter(value)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  content: { paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, gap: spacing.sm },
});
