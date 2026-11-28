import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text } from 'react-native';
import { interaction } from '@/components/ui/interaction';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

interface QuestionRowProps {
  disabled?: boolean;
  text: string;
  onPress: (text: string) => void;
}

export function QuestionRow({ text, disabled = false, onPress }: QuestionRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => onPress(text)}
      style={(state) => [styles.row, interaction(state, disabled), disabled && styles.disabled]}
    >
      <Text style={styles.text}>{text}</Text>
      <ChevronRight size={sizes.iconSm} color={colors.text3} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  disabled: { opacity: 0.5 },
  text: { ...typography.body, color: colors.text, flex: 1 },
});
