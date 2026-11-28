import { StyleSheet, Text, View } from 'react-native';
import { AskAssistantButton } from '@/components/AskAssistantButton';
import { useLayout } from '@/hooks/useLayout';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

export function AppBar() {
  const { isWide } = useLayout();

  return (
    <View style={styles.bar}>
      <View style={styles.logo}>
        <Text style={styles.logoText}>P</Text>
      </View>
      <Text numberOfLines={1} style={styles.title}>
        Truck Parking
      </Text>
      <Text numberOfLines={1} style={styles.subtitle}>
        Request manager
      </Text>
      {isWide && (
        <View style={styles.entry}>
          <AskAssistantButton variant="bar" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logo: {
    width: sizes.control - spacing.md,
    height: sizes.control - spacing.md,
    borderRadius: radii.control,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { ...typography.bodyStrong, color: colors.onPrimary },
  entry: { marginLeft: 'auto' },
  title: { ...typography.heading, color: colors.text, flexShrink: 0 },
  subtitle: { ...typography.meta, color: colors.text2, flexShrink: 1 },
});
