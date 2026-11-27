import { PARKING_REQUEST_STATUSES } from '@truck-parking/shared';
import type { Dispatch, SetStateAction } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { STATUS_LABELS } from '@/constants/labels';
import { spacing } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import type { StatusFilter } from '@/modules/home/types';

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...PARKING_REQUEST_STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] })),
];

interface StatusFilterBarProps {
  filter: StatusFilter;
  setFilter: Dispatch<SetStateAction<StatusFilter>>;
}

export function StatusFilterBar({ filter, setFilter }: StatusFilterBarProps) {
  const { isWide } = useLayout();

  return (
    <ScrollView
      horizontal={!isWide}
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={[styles.content, isWide && styles.wrap]}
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
  scroll: { flexGrow: 0, flexShrink: 0 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  content: { paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, gap: spacing.sm },
});
