import Head from 'expo-router/head';
import { Platform } from 'react-native';
import HomeScreen from '@/modules/home/HomeScreen';
import { SelectPlaceholder } from '@/modules/shell/containers/SelectPlaceholder';

export default function IndexRoute() {
  return (
    <>
      <Head>
        <title>Parking requests · Truck Parking</title>
      </Head>
      {Platform.OS === 'web' ? <SelectPlaceholder /> : <HomeScreen />}
    </>
  );
}
