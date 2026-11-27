import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { colors } from '@/constants/theme';
import { HomeProvider } from './context/HomeContext';
import { HomeContent } from './containers/HomeContent/HomeContent';

export default function HomeScreen() {
  return (
    <HomeProvider>
      <SafeAreaView edges={['top']} style={styles.safe}>
        <HomeContent />
      </SafeAreaView>
    </HomeProvider>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.bg } });
