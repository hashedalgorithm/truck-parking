import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AiAvatar } from '@/components/ui/AiAvatar';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

interface ChatBubbleProps {
  role: 'user' | 'assistant';
  tone?: 'default' | 'error';
  live?: boolean;
  text?: string;
  children?: ReactNode;
}

export function ChatBubble({
  role,
  tone = 'default',
  live = false,
  text,
  children,
}: ChatBubbleProps) {
  if (role === 'user') {
    return (
      <View style={styles.userBubble}>
        <Text style={styles.userText}>{text}</Text>
      </View>
    );
  }

  return (
    <View style={styles.assistantRow}>
      <AiAvatar />
      <View style={styles.assistantColumn}>
        <View
          accessibilityLiveRegion={live ? 'polite' : undefined}
          style={[styles.assistantBubble, tone === 'error' && styles.errorBubble]}
        >
          {text ? (
            <Text style={[styles.assistantText, tone === 'error' && styles.errorText]}>{text}</Text>
          ) : (
            children
          )}
        </View>
        {text ? children : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.dialog,
    backgroundColor: colors.primary,
  },
  userText: { ...typography.body, color: colors.onPrimary },
  assistantRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  assistantColumn: { flex: 1, minWidth: sizes.avatar, gap: spacing.md, alignItems: 'flex-start' },
  assistantBubble: {
    maxWidth: '100%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.dialog,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  assistantText: { ...typography.body, color: colors.text },
  errorBubble: { backgroundColor: colors.dangerBg, borderColor: colors.danger },
  errorText: { color: colors.danger },
});
