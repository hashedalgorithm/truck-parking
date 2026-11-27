import { useLocalSearchParams } from 'expo-router';
import DetailScreen from '@/modules/detail/DetailScreen';

export default function RequestDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <DetailScreen id={id} />;
}
