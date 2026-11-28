import Head from 'expo-router/head';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AssistantContent } from '@/modules/assistant/containers/AssistantContent';
import { AssistantHeader } from '@/modules/assistant/containers/AssistantHeader';

export default function AssistantScreen() {
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <Head>
        <title>Parking assistant · Truck Parking</title>
      </Head>
      <AssistantHeader />
      <AssistantContent />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1, minHeight: 0, backgroundColor: colors.bg } });
