import { Slot } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { colors, layout } from '@/constants/theme';
import { HomeContent } from '@/modules/home/containers/HomeContent/HomeContent';
import { HomeProvider } from '@/modules/home/context/HomeContext';
import { AppBar } from './containers/AppBar/AppBar';

export function ShellLayout() {
  return (
    <HomeProvider>
      <View style={styles.root}>
        <AppBar />
        <View style={styles.body}>
          <View style={styles.list}>
            <HomeContent />
          </View>
          <View style={styles.detail}>
            <Slot />
          </View>
        </View>
      </View>
    </HomeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, flexDirection: 'row' },
  list: { width: layout.listPane, borderRightWidth: 1, borderRightColor: colors.border },
  detail: { flex: 1 },
});
