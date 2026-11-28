import { useRouter } from 'expo-router';
import { ArrowLeft, X } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useGetAssistantHealth } from '@/api/queries';
import { interaction } from '@/components/ui/interaction';
import { colors, fonts, radii, sizes, spacing, typography } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';

export function AssistantHeader() {
  const router = useRouter();
  const { isWide } = useLayout();
  const close = () => (router.canGoBack() && !isWide ? router.back() : router.replace('/'));
  const Icon = isWide ? X : ArrowLeft;
  const { data: health, isError } = useGetAssistantHealth();
  const online = health?.status === 'ok';
  const badge = health
    ? online
      ? `${health.model} · online`
      : `offline · ${health.ollama === 'down' ? 'Ollama not running' : 'model not pulled'}`
    : isError
      ? 'offline · service unreachable'
      : null;

  return (
    <View style={[styles.row, isWide && styles.rowWide]}>
      {!isWide && (
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          hitSlop={(sizes.touchTarget - sizes.iconSm) / 2}
          onPress={close}
          style={interaction}
        >
          <Icon size={sizes.iconSm} color={colors.text} />
        </Pressable>
      )}
      <View style={styles.titles}>
        <Text accessibilityRole="header" style={styles.title}>
          Parking assistant
        </Text>
        <Text style={styles.subtitle}>Suggests only. You confirm every change.</Text>
        {badge && (
          <View style={[styles.badge, !online && styles.badgeOffline]}>
            <Text style={[styles.badgeText, !online && styles.badgeTextOffline]}>{badge}</Text>
          </View>
        )}
      </View>
      {isWide && (
        <Pressable
          accessibilityLabel="Close assistant"
          accessibilityRole="button"
          hitSlop={spacing.md}
          onPress={close}
          style={interaction}
        >
          <Icon size={sizes.iconSm} color={colors.text2} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.lg },
  rowWide: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  titles: { flex: 1, gap: spacing.xs },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryBg,
  },
  badgeOffline: { backgroundColor: colors.dangerBg },
  badgeTextOffline: { color: colors.danger },
  badgeText: { ...typography.caption, fontFamily: fonts.semibold, color: colors.primary },
  title: { ...typography.heading, color: colors.text },
  subtitle: { ...typography.meta, color: colors.text2 },
});
