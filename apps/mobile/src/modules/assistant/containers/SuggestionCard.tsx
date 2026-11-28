import type { AssistantSuggestion, ParkingRequest } from '@truck-parking/shared';
import { StyleSheet, Text } from 'react-native';
import { useGetRequest } from '@/api/queries';
import { colors, typography } from '@/constants/theme';
import { SuggestionPanel } from '@/modules/assistant/containers/SuggestionPanel';

interface SuggestionCardProps {
  suggestion: AssistantSuggestion;
  requests: ParkingRequest[];
}

export function SuggestionCard({ suggestion, requests }: SuggestionCardProps) {
  const { data: request, error } = useGetRequest(suggestion.requestId);
  if (error && !request) return <Text style={styles.error}>{error.message}</Text>;
  if (!request) return null;

  const fromStatus = requests.find(({ id }) => id === suggestion.requestId)?.status;
  return (
    <SuggestionPanel
      suggestion={suggestion}
      request={request}
      fromStatus={fromStatus ?? request.status}
    />
  );
}

const styles = StyleSheet.create({ error: { ...typography.label, color: colors.danger } });
