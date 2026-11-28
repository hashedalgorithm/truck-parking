import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { AiAvatar } from '@/components/ui/AiAvatar';
import { interaction } from '@/components/ui/interaction';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

interface AskAssistantButtonProps {
  variant: 'floating' | 'bar';
}

export function AskAssistantButton({ variant }: AskAssistantButtonProps) {
  const router = useRouter();
  const floating = variant === 'floating';

  return (
    <Pressable
      accessibilityLabel="Ask assistant"
      accessibilityRole="button"
      onPress={() => router.push('/assistant')}
      style={(state) => [styles.base, floating ? styles.floating : styles.bar, interaction(state)]}
    >
      <AiAvatar />
      <Text style={[styles.label, !floating && styles.barLabel]}>
        {floating ? 'Ask assistant' : 'Assistant'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  floating: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    height: sizes.fab,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  bar: {
    height: sizes.chip + spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primaryBg,
  },
  label: { ...typography.bodyStrong, color: colors.onPrimary },
  barLabel: { ...typography.labelStrong, color: colors.primary },
});
