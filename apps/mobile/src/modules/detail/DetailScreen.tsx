import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { isNotFound } from '@/api/errors';
import { colors } from '@/constants/theme';
import { DetailBody } from './containers/DetailBody/DetailBody';
import { DetailError } from './containers/DetailError/DetailError';
import { DetailHeader } from './containers/DetailHeader/DetailHeader';
import { DetailNotFound } from './containers/DetailNotFound/DetailNotFound';
import { DetailSkeleton } from './containers/DetailSkeleton/DetailSkeleton';
import { DetailProvider } from './context/DetailContext';
import { useRequest } from './hooks/useRequest';

type DetailScreenProps = { id: string };

export default function DetailScreen({ id }: DetailScreenProps) {
  const { data, isPending, error, refetch } = useRequest(id);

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
      {data ? (
        <DetailProvider key={data.id} request={data}>
          <DetailBody />
        </DetailProvider>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.bg } });
