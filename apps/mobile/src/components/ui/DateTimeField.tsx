import DateTimePicker from '@react-native-community/datetimepicker';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

interface DateTimeFieldProps {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  error?: string;
}

export function DateTimeField({ label, value, onChange, error }: DateTimeFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.picker}>
        {value ? (
          <DateTimePicker
            accessibilityLabel={label}
            display="compact"
            mode="datetime"
            onValueChange={(_, date) => onChange(date.toISOString())}
            value={new Date(value)}
          />
        ) : (
          <Pressable
            accessibilityLabel={label}
            accessibilityRole="button"
            onPress={() => onChange(new Date().toISOString())}
            style={styles.placeholder}
          >
            <Text style={styles.placeholderText}>Select date and time</Text>
          </Pressable>
        )}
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
  picker: { alignItems: 'flex-start' },
  placeholder: {
    minHeight: sizes.control,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  placeholderText: { ...typography.body, color: colors.placeholder },
  error: { ...typography.caption, color: colors.danger },
});
