import Head from 'expo-router/head';
import { useLayout } from '@/hooks/useLayout';
import HomeScreen from '@/modules/home/HomeScreen';
import { SelectPlaceholder } from '@/modules/shell/containers/SelectPlaceholder';

export default function IndexRoute() {
  const { isWeb } = useLayout();
  return (
    <>
      <Head>
        <title>Parking requests · Truck Parking</title>
      </Head>
      {isWeb ? <SelectPlaceholder /> : <HomeScreen />}
    </>
  );
}
