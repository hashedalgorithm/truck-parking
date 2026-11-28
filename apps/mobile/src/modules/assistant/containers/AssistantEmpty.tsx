import { StyleSheet, Text, View } from 'react-native';
import { AiAvatar } from '@/components/ui/AiAvatar';
import { QuestionRow } from '@/modules/assistant/containers/QuestionRow';
import { colors, spacing, typography } from '@/constants/theme';

const QUESTIONS = [
  'Which requests are still pending?',
  'Show me all approved tankers.',
  'Which requests are scheduled for tonight?',
  'Are there any unusually long parking requests?',
  'Approve Anna Schmidt',
  'Reject the request for B-TR 1234',
];

interface AssistantEmptyProps {
  disabled: boolean;
  onAsk: (question: string) => void;
}

export function AssistantEmpty({ disabled, onAsk }: AssistantEmptyProps) {
  return (
    <View style={styles.container}>
      <AiAvatar large />
      <Text style={styles.title}>Hi, I’m your parking assistant</Text>
      <Text style={styles.message}>
        Ask about parking requests. I can suggest status updates, but nothing changes until you
        confirm.
      </Text>
      <Text style={styles.overline}>TRY ASKING</Text>
      <View style={styles.questions}>
        {QUESTIONS.map((question) => (
          <QuestionRow key={question} text={question} disabled={disabled} onPress={onAsk} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xl },
  title: { ...typography.heading, color: colors.text, textAlign: 'center' },
  message: { ...typography.body, color: colors.text2, textAlign: 'center' },
  overline: { ...typography.overline, color: colors.text2, marginTop: spacing.md },
  questions: { alignSelf: 'stretch', gap: spacing.md },
});
