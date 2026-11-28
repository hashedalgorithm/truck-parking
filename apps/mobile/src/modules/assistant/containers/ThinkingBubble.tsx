import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { ChatBubble } from '@/modules/assistant/containers/ChatBubble';
import { colors, spacing, typography } from '@/constants/theme';

export function ThinkingBubble() {
  return (
    <ChatBubble role="assistant">
      <View accessibilityLiveRegion="polite" style={styles.row}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.text}>Thinking…</Text>
      </View>
    </ChatBubble>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { ...typography.body, color: colors.text2 },
});
