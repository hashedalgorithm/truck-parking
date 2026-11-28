import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useAssistantChat } from '@/api/queries';
import { layout, spacing } from '@/constants/theme';
import { AssistantComposer } from '@/modules/assistant/containers/AssistantComposer';
import { AssistantEmpty } from '@/modules/assistant/containers/AssistantEmpty';
import { AssistantError } from '@/modules/assistant/containers/AssistantError';
import { ChatBubble } from '@/modules/assistant/containers/ChatBubble';
import { QuestionRow } from '@/modules/assistant/containers/QuestionRow';
import { ResultList } from '@/modules/assistant/containers/ResultList';
import { SuggestionCard } from '@/modules/assistant/containers/SuggestionCard';
import { ThinkingBubble } from '@/modules/assistant/containers/ThinkingBubble';
import type { ChatMessage } from '@/modules/assistant/types';

const MAX_TURNS = 19;
const MAX_CHARS = 1000;

export function AssistantContent() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const chat = useAssistantChat();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const send = (history: ChatMessage[]) =>
    chat.mutate(
      history.slice(-MAX_TURNS).map(({ role, content }) => ({
        role,
        content: content.slice(0, MAX_CHARS),
      })),
      {
        onSuccess: ({ message, requests, suggestion, examples }) =>
          setMessages([
            ...history,
            {
              id: history.length,
              role: 'assistant',
              content: message,
              requests,
              suggestion,
              examples,
            },
          ]),
      },
    );

  const ask = (content: string) => {
    if (chat.isPending) return;
    const history: ChatMessage[] = [...messages, { id: messages.length, role: 'user', content }];
    setMessages(history);
    send(history);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView
        ref={scroll}
        contentContainerStyle={styles.content}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        style={styles.scroll}
      >
        <View style={styles.column}>
          {messages.length === 0 && <AssistantEmpty disabled={chat.isPending} onAsk={ask} />}
          {messages.map(({ id, role, content, requests, suggestion, examples }) => (
            <ChatBubble
              key={id}
              role={role}
              text={content}
              live={role === 'assistant' && id === messages.length - 1}
            >
              {requests && <ResultList requests={requests} />}
              {examples && examples.length > 0 && (
                <View style={styles.examples}>
                  {examples.map((example) => (
                    <QuestionRow
                      key={example}
                      text={example}
                      disabled={chat.isPending}
                      onPress={ask}
                    />
                  ))}
                </View>
              )}
              {suggestion && <SuggestionCard suggestion={suggestion} requests={requests ?? []} />}
            </ChatBubble>
          ))}
          {chat.isPending && <ThinkingBubble />}
          {chat.isError && (
            <AssistantError message={chat.error.message} onRetry={() => send(messages)} />
          )}
        </View>
      </ScrollView>
      <AssistantComposer disabled={chat.isPending} onSend={ask} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 0 },
  scroll: { flex: 1, minHeight: 0 },
  content: { padding: spacing.lg, flexGrow: 1 },
  examples: { alignSelf: 'stretch', gap: spacing.sm },
  column: {
    width: '100%',
    maxWidth: layout.assistantMaxWidth,
    alignSelf: 'center',
    gap: spacing.lg,
  },
});
