import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/constants/theme';

interface RefreshErrorBannerProps {
  message: string;
}

export function RefreshErrorBanner({ message }: RefreshErrorBannerProps) {
  return (
    <View accessibilityRole="alert" style={styles.banner}>
      <Text style={styles.text}>Couldn’t refresh. {message}</Text>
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
