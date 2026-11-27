import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/constants/theme';
import type { ReactNode } from 'react';

interface ActionsCardProps {
  children: ReactNode;
}

export function ActionsCard({ children }: ActionsCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Actions</Text>
      {children}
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
