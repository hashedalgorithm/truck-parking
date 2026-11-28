import DateTimePicker from '@react-native-community/datetimepicker';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/constants/theme';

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
        <DateTimePicker
          accessibilityLabel={label}
          display="compact"
          mode="datetime"
          onChange={(_, date) => date && onChange(date.toISOString())}
          value={new Date(value)}
        />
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
  error: { ...typography.caption, color: colors.danger },
});
