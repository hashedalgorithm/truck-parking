import type { ParkingSpot } from '@truck-parking/shared';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { useLayout } from '@/hooks/useLayout';
import { OptionList, type Option } from '@/components/ui/OptionList';
import { colors, spacing, typography } from '@/constants/theme';

interface SpotPickerProps {
  spots: ParkingSpot[] | undefined;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  zones: string[];
  zone: string | undefined;
  onZoneChange: (zone: string | undefined) => void;
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  error?: string;
}

export function SpotPicker({
  spots,
  isPending,
  isError,
  onRetry,
  zones,
  zone,
  onZoneChange,
  selectedId,
  onSelect,
  error,
}: SpotPickerProps) {
  const { isWide } = useLayout();
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal={!isWide}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.zones, isWide && styles.zonesWrap]}
      >
        <Chip label="All zones" selected={!zone} onPress={() => onZoneChange(undefined)} />
        {zones.map((name) => (
          <Chip
            key={name}
            label={`Zone ${name}`}
            selected={zone === name}
            onPress={() => onZoneChange(name)}
          />
        ))}
      </ScrollView>
      {renderSpots()}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );

  function renderSpots() {
    if (spots)
      return spots.length ? (
        <OptionList options={toOptions(spots)} selectedId={selectedId} onSelect={onSelect} />
      ) : (
        <Text style={styles.hint}>No parking spots in this zone.</Text>
      );
    if (isError) {
      return (
        <View style={styles.status}>
          <Text style={styles.error}>Couldn’t load parking spots.</Text>
          <Button label="Retry" variant="secondary" onPress={onRetry} />
        </View>
      );
    }
    return isPending ? <ActivityIndicator color={colors.primary} style={styles.status} /> : null;
  }
}

const toOptions = (spots: ParkingSpot[]): Option[] =>
  spots.map((spot) => ({
    id: spot.id,
    label: spot.label,
    detail: spot.available ? `Zone ${spot.zone}` : 'Unavailable for this window',
    disabled: !spot.available,
  }));

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  zonesWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  zones: { gap: spacing.sm, paddingVertical: spacing.sm },
  status: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg },
  hint: { ...typography.body, color: colors.text2, paddingVertical: spacing.lg },
  error: { ...typography.caption, color: colors.danger },
});
