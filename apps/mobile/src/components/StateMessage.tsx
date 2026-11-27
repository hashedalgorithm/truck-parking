import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, sizes, spacing, typography } from '@/constants/theme';

interface StateMessageProps {
  icon: ReactNode;
  iconBackground: string;
  title: string;
  message: string;
  action: ReactNode;
}

export function StateMessage({ icon, iconBackground, title, message, action }: StateMessageProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.icon, { backgroundColor: iconBackground }]}>{icon}</View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.xxl * 2 },
  icon: {
    width: sizes.stateGlyph,
    height: sizes.stateGlyph,
    borderRadius: sizes.stateGlyph / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...typography.heading, color: colors.text, marginTop: spacing.lg },
  message: {
    ...typography.body,
    color: colors.text2,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
});
