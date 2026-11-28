import { Pressable, StyleSheet, Text, View } from 'react-native';
import { interaction } from '@/components/ui/interaction';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string> {
  label: string;
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  error?: string;
}

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
}: SegmentedProps<T>) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View accessibilityRole="radiogroup" style={styles.row}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              aria-checked={selected}
              onPress={() => onChange(option.value)}
              style={(state) => [styles.segment, interaction(state), selected && styles.selected]}
            >
              <Text style={[styles.text, selected && styles.textSelected]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  label: { ...typography.labelStrong, color: colors.text },
  row: { flexDirection: 'row', gap: spacing.sm },
  segment: {
    flex: 1,
    minHeight: sizes.control,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.primaryBg, borderColor: colors.primary },
  text: { ...typography.label, color: colors.text },
  textSelected: { ...typography.labelStrong, color: colors.primary },
  error: { ...typography.caption, color: colors.danger },
});
