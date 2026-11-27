import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { interaction } from '@/components/ui/interaction';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'danger' | 'dangerOutline';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  label: string;
  variant?: Variant;
  loading?: boolean;
}

const VARIANTS: Record<Variant, { container: ViewStyle; text: string }> = {
  primary: { container: { backgroundColor: colors.primary }, text: colors.onPrimary },
  secondary: {
    container: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    text: colors.text,
  },
  danger: { container: { backgroundColor: colors.danger }, text: colors.onPrimary },
  dangerOutline: {
    container: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.danger },
    text: colors.danger,
  },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: ButtonProps) {
  const { container, text } = VARIANTS[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={(state) => [
        styles.base,
        container,
        interaction(state, inactive),
        inactive && styles.dimmed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={text} />
      ) : (
        <Text style={[styles.label, { color: text }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: sizes.control,
    minWidth: sizes.buttonMinWidth,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimmed: { opacity: 0.6 },
  label: typography.bodyStrong,
});
