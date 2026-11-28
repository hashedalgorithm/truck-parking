import { useRouter } from 'expo-router';
import type { ParkingRequest } from '@truck-parking/shared';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import { RequestCard } from '@/modules/home/containers/RequestCard';

interface ResultListProps {
  requests: ParkingRequest[];
}

export function ResultList({ requests }: ResultListProps) {
  const router = useRouter();
  const { isWide } = useLayout();
  if (requests.length === 0) return null;

  const open = (id: string) => {
    const href = { pathname: '/requests/[id]', params: { id } } as const;
    return isWide ? router.replace(href) : router.push(href);
  };

  return (
    <View style={styles.list}>
      <Text style={styles.title}>
        {requests.length} matching {requests.length === 1 ? 'request' : 'requests'}
      </Text>
      {requests.map((request) => (
        <RequestCard key={request.id} request={request} onPress={open} />
      ))}
      <Text style={styles.hint}>Tap a request to open its details.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { alignSelf: 'stretch', gap: spacing.sm },
  title: { ...typography.labelStrong, color: colors.text2 },
  hint: { ...typography.caption, color: colors.text2 },
});
