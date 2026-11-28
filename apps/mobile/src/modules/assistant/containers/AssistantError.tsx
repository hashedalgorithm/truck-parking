import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { ChatBubble } from '@/modules/assistant/containers/ChatBubble';

interface AssistantErrorProps {
  message: string;
  onRetry: () => void;
}

export function AssistantError({ message, onRetry }: AssistantErrorProps) {
  return (
    <ChatBubble role="assistant" tone="error" text={message}>
      <View accessibilityRole="alert" style={styles.retry}>
        <Button label="Retry" onPress={onRetry} />
      </View>
    </ChatBubble>
  );
}

const styles = StyleSheet.create({ retry: { alignSelf: 'flex-start' } });
