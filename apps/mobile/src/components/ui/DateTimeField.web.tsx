import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

interface DateTimeFieldProps {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  error?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

const toLocalInput = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export function DateTimeField({ label, value, onChange, error }: DateTimeFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <input
        aria-invalid={!!error}
        aria-label={label}
        onChange={(event) => {
          const date = new Date(event.target.value);
          onChange(Number.isNaN(date.getTime()) ? '' : date.toISOString());
        }}
        style={{
          height: sizes.control,
          boxSizing: 'border-box',
          padding: `0 ${spacing.lg}px`,
          borderRadius: radii.control,
          border: `1px solid ${error ? colors.danger : colors.border}`,
          backgroundColor: colors.surface,
          color: colors.text,
          fontFamily: typography.body.fontFamily,
          fontSize: typography.body.fontSize,
        }}
        type="datetime-local"
        value={toLocalInput(value)}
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
  error: { ...typography.caption, color: colors.danger },
});
