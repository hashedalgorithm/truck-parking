import { ArrowUp } from 'lucide-react-native';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { interaction } from '@/components/ui/interaction';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

const MAX_LENGTH = 1000;

interface AssistantComposerProps {
  disabled: boolean;
  onSend: (text: string) => void;
}

export function AssistantComposer({ disabled, onSend }: AssistantComposerProps) {
  const [text, setText] = useState('');
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => input.current?.focus(), []);

  const send = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    setText('');
    onSend(trimmed);
    input.current?.focus();
  };

  return (
    <View style={styles.bar}>
      <TextInput
        ref={input}
        accessibilityLabel="Ask about parking requests"
        maxLength={MAX_LENGTH}
        onChangeText={setText}
        onSubmitEditing={send}
        placeholder="Ask about parking requests..."
        placeholderTextColor={colors.placeholder}
        returnKeyType="send"
        style={styles.input}
        value={text}
      />
      <Pressable
        accessibilityLabel="Send"
        accessibilityRole="button"
        disabled={disabled || !text.trim()}
        onPress={send}
        style={(state) => [
          styles.send,
          interaction(state, disabled || !text.trim()),
          (disabled || !text.trim()) && styles.sendDisabled,
        ]}
      >
        <ArrowUp size={sizes.iconSm} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    ...typography.body,
    flex: 1,
    height: sizes.control,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  send: {
    width: sizes.control,
    height: sizes.control,
    borderRadius: sizes.control / 2,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { backgroundColor: colors.disabled },
});
