import type { ParkingSpot } from '@truck-parking/shared';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { useLayout } from '@/hooks/useLayout';
import type { SpotSelection } from '@/modules/detail/hooks/useSpotSelection';
import { OptionList, type Option } from '@/components/ui/OptionList';
import { colors, spacing, typography } from '@/constants/theme';

interface SpotPickerProps {
  selection: SpotSelection;
  error?: string;
}

export function SpotPicker({ selection, error }: SpotPickerProps) {
  const { windowSpots, zones, zone, setZone, spotId, select } = selection;
  const { data: spots, isPending, isError } = windowSpots;
  const message = error ?? selection.error;
  const { isWide } = useLayout();

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal={!isWide}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.zones, isWide && styles.zonesWrap]}
      >
        <Chip label="All zones" selected={!zone} onPress={() => setZone(undefined)} />
        {zones.map((name) => (
          <Chip
            key={name}
            label={`Zone ${name}`}
            selected={zone === name}
            onPress={() => setZone(name)}
          />
        ))}
      </ScrollView>
      {renderSpots()}
      {message ? <Text style={styles.error}>{message}</Text> : null}
    </View>
  );

  function renderSpots() {
    if (spots)
      return spots.length ? (
        <OptionList options={toOptions(spots)} selectedId={spotId} onSelect={select} />
      ) : (
        <Text style={styles.hint}>No parking spots in this zone.</Text>
      );
    if (isError) {
      return (
        <View style={styles.status}>
          <Text style={styles.error}>Couldn’t load parking spots.</Text>
          <Button label="Retry" variant="secondary" onPress={() => void windowSpots.refetch()} />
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
