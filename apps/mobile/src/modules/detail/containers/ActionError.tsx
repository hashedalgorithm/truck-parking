import type { UpdateStatusInput } from '@truck-parking/shared';
import { TriangleAlert } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { interaction } from '@/components/ui/interaction';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';
import { actionFor } from '@/modules/detail/utils/actions';

interface ActionErrorProps {
  input: UpdateStatusInput;
  onRetry: (input: UpdateStatusInput) => void;
}

export function ActionError({ input, onRetry }: ActionErrorProps) {
  return (
    <View accessibilityRole="alert" style={styles.banner}>
      <TriangleAlert size={sizes.iconSm} color={colors.danger} />
      <Text style={styles.text}>Couldn’t {actionFor(input.status).verb} the request.</Text>
      <Pressable
        accessibilityRole="button"
        hitSlop={spacing.md}
        onPress={() => onRetry(input)}
        style={interaction}
      >
        <Text style={styles.retry}>Retry</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.card,
    backgroundColor: colors.dangerBg,
  },
  text: { ...typography.body, color: colors.danger, flex: 1 },
  retry: { ...typography.labelStrong, color: colors.danger },
});
