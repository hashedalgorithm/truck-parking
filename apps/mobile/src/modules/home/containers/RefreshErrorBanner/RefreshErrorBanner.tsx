import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/constants/theme';

export function RefreshErrorBanner() {
  return (
    <View accessibilityRole="alert" style={styles.banner}>
      <Text style={styles.text}>Couldn’t refresh. Showing the last loaded requests.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: spacing.lg,
    padding: spacing.md,
    borderRadius: radii.control,
    backgroundColor: colors.dangerBg,
  },
  text: { ...typography.label, color: colors.danger },
});
