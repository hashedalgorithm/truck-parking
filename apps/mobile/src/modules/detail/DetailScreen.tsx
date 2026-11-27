import Head from 'expo-router/head';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { useGetRequest } from '@/api/queries';
import { colors } from '@/constants/theme';
import { DetailBody } from '@/modules/detail/containers/DetailBody';
import { DetailError } from '@/modules/detail/containers/DetailError';
import { DetailHeader } from '@/modules/detail/containers/DetailHeader';
import { DetailSkeleton } from '@/modules/detail/containers/DetailSkeleton';

interface DetailScreenProps {
  id: string;
}

export default function DetailScreen({ id }: DetailScreenProps) {
  const { data, isPending, error, refetch } = useGetRequest(id);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <Head>
        <title>{`${data?.driverName ?? 'Request'} · Truck Parking`}</title>
      </Head>
      <DetailHeader status={data?.status} />
      {isPending ? <DetailSkeleton /> : null}
      {error && !data ? (
        <DetailError message={error.message} onRetry={() => void refetch()} />
      ) : null}
      {data ? <DetailBody key={data.id} request={data} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1, minHeight: 0, backgroundColor: colors.bg } });
