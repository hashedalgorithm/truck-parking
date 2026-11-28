import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AiAvatar } from '@/components/ui/AiAvatar';
import { interaction } from '@/components/ui/interaction';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';

const QUESTIONS = [
  'Which requests are still pending?',
  'Show me all approved tankers.',
  'Which requests are scheduled for tonight?',
  'Are there any unusually long parking requests?',
];

interface AssistantEmptyProps {
  onAsk: (question: string) => void;
}

export function AssistantEmpty({ onAsk }: AssistantEmptyProps) {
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
          <Pressable
            key={question}
            accessibilityRole="button"
            onPress={() => onAsk(question)}
            style={(state) => [styles.question, interaction(state)]}
          >
            <Text style={styles.questionText}>{question}</Text>
            <ChevronRight size={sizes.iconSm} color={colors.text3} />
          </Pressable>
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
  question: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  questionText: { ...typography.body, color: colors.text, flex: 1 },
});
