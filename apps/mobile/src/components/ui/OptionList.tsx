import { Check } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { interaction } from '@/components/ui/interaction';
import { colors, layout, radii, sizes, spacing, typography } from '@/constants/theme';

export interface Option {
  id: string;
  label: string;
  detail?: string;
  disabled?: boolean;
}

interface OptionListProps {
  options: Option[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}

export function OptionList({ options, selectedId, onSelect }: OptionListProps) {
  return (
    <ScrollView accessibilityRole="radiogroup" style={styles.list} nestedScrollEnabled>
      {options.map(({ id, label, detail, disabled }) => {
        const selected = id === selectedId;
        return (
          <Pressable
            key={id}
            accessibilityRole="radio"
            accessibilityState={{ disabled }}
            aria-checked={selected}
            disabled={disabled}
            onPress={() => onSelect(id)}
            style={(state) => [
              styles.row,
              interaction(state, disabled, true),
              selected && styles.selected,
              disabled && styles.disabled,
            ]}
          >
            <Text style={styles.label}>{label}</Text>
            {detail ? <Text style={styles.detail}>{detail}</Text> : null}
            <View style={styles.spacer} />
            {selected ? <Check size={sizes.iconSm} color={colors.primary} /> : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    maxHeight: layout.optionListMaxHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.primaryBg },
  disabled: { opacity: 0.5 },
  label: { ...typography.bodyStrong, color: colors.text },
  detail: { ...typography.meta, color: colors.text2 },
  spacer: { flex: 1 },
});
