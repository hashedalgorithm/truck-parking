import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { isNotFound } from '@/api/errors';
import { useGetRequest } from '@/api/queries';
import { colors } from '@/constants/theme';
import { DetailBody } from '@/modules/detail/containers/DetailBody';
import { DetailError } from '@/modules/detail/containers/DetailError';
import { DetailHeader } from '@/modules/detail/containers/DetailHeader';
import { DetailNotFound } from '@/modules/detail/containers/DetailNotFound';
import { DetailSkeleton } from '@/modules/detail/containers/DetailSkeleton';

interface DetailScreenProps {
  id: string;
}

export default function DetailScreen({ id }: DetailScreenProps) {
  const { data, isPending, error, refetch } = useGetRequest(id);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <DetailHeader status={data?.status} />
      {isPending ? <DetailSkeleton /> : null}
      {error && !data ? (
        isNotFound(error) ? (
          <DetailNotFound />
        ) : (
          <DetailError onRetry={() => void refetch()} />
        )
      ) : null}
      {data ? <DetailBody key={data.id} request={data} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.bg } });
