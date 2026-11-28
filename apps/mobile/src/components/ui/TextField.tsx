import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
}

const MULTILINE_HEIGHT = 96;

export function TextField({ label, error, multiline, ...input }: TextFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        aria-invalid={!!error}
        multiline={multiline}
        placeholderTextColor={colors.placeholder}
        style={[styles.input, multiline && styles.multiline, !!error && styles.inputError]}
        {...input}
      />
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
  input: {
    ...typography.body,
    minHeight: sizes.control,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  multiline: { height: MULTILINE_HEIGHT, paddingTop: spacing.md, textAlignVertical: 'top' },
  inputError: { borderColor: colors.danger },
  error: { ...typography.caption, color: colors.danger },
});
