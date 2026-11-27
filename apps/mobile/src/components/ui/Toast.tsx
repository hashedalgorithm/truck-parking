import { Check, X } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { interaction } from '@/components/ui/interaction';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

export const TOAST_DURATION_MS = 4000;

export type ToastTone = 'success' | 'error';

interface ToastProps {
  tone: ToastTone;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
}

export function Toast({ tone, message, actionLabel, onAction, onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  const Icon = tone === 'success' ? Check : X;

  return (
    <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.toast}>
      <View
        style={[
          styles.icon,
          { backgroundColor: tone === 'success' ? colors.success : colors.danger },
        ]}
      >
        <Icon size={sizes.iconXs} color={colors.onPrimary} />
      </View>
      <Text style={styles.message}>{message}</Text>
      {actionLabel ? (
        <Pressable
          accessibilityRole="button"
          hitSlop={spacing.md}
          onPress={onAction}
          style={interaction}
        >
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.card,
    backgroundColor: colors.text,
  },
  icon: {
    width: sizes.badgeIcon,
    height: sizes.badgeIcon,
    borderRadius: sizes.badgeIcon / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { ...typography.body, color: colors.onPrimary, flex: 1 },
  action: { ...typography.labelStrong, color: colors.dangerBg },
});
