import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button/Button';
import { OptionList, type Option } from '@/components/ui/OptionList/OptionList';
import { colors, spacing, typography } from '@/constants/theme';
import { useParkingSpots } from '@/hooks/useParkingSpots';

type SpotPickerProps = {
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  error?: string;
};

export function SpotPicker({ selectedId, onSelect, error }: SpotPickerProps) {
  const { data, isPending, isError, refetch } = useParkingSpots();

  if (isPending) return <ActivityIndicator color={colors.primary} style={styles.status} />;
  if (isError && !data) {
    return (
      <View style={styles.status}>
        <Text style={styles.error}>Couldn’t load parking spots.</Text>
        <Button label="Retry" variant="secondary" onPress={() => void refetch()} />
      </View>
    );
  }

  const options: Option[] = (data ?? []).map((spot) => ({
    id: spot.id,
    label: spot.label,
    detail: spot.available ? `Zone ${spot.zone}` : 'Unavailable',
    disabled: !spot.available,
  }));

  return (
    <View style={styles.container}>
      <OptionList options={options} selectedId={selectedId} onSelect={onSelect} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  status: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg },
  error: { ...typography.caption, color: colors.danger },
});
