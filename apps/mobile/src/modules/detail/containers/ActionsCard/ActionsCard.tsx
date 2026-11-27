import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/constants/theme';
import { ActionButtons } from '../ActionButtons/ActionButtons';

export function ActionsCard() {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Actions</Text>
      <ActionButtons />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: { ...typography.labelStrong, color: colors.text2 },
});
