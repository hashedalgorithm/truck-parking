import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/constants/theme';

type StateMessageProps = {
  glyph: string;
  glyphColor: string;
  glyphBackground: string;
  title: string;
  message: string;
  action: ReactNode;
};

export function StateMessage({
  glyph,
  glyphColor,
  glyphBackground,
  title,
  message,
  action,
}: StateMessageProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.glyph, { backgroundColor: glyphBackground }]}>
        <Text style={[styles.glyphText, { color: glyphColor }]}>{glyph}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.xxl * 2 },
  glyph: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyphText: { ...typography.display, fontSize: 32 },
  title: { ...typography.heading, color: colors.text, marginTop: spacing.lg },
  message: {
    ...typography.body,
    color: colors.text2,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
});
