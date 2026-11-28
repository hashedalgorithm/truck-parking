import { Slot, useGlobalSearchParams, usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import { HomeContent } from '@/modules/home/containers/HomeContent';
import { AppBar } from '@/modules/shell/containers/AppBar';

export function ShellLayout() {
  const { isWide, listPaneWidth } = useLayout();
  const { id } = useGlobalSearchParams<{ id?: string }>();
  const pathname = usePathname();
  const showList = isWide || (!id && pathname !== '/assistant');
  const showDetail = isWide || !!id || pathname === '/assistant';

  return (
    <View style={styles.root}>
      <AppBar />
      <View style={styles.body}>
        <View
          style={[
            styles.list,
            isWide && {
              flexGrow: 0,
              flexShrink: 0,
              flexBasis: listPaneWidth,
              borderRightWidth: 1,
            },
            !showList && styles.hidden,
          ]}
        >
          <HomeContent />
        </View>
        <View style={[styles.detail, !showDetail && styles.hidden]}>
          <Slot />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, flexDirection: 'row', minHeight: 0 },
  list: { flex: 1, minWidth: 0, minHeight: 0, borderRightColor: colors.border },
  detail: { flex: 1, minWidth: 0, minHeight: 0 },
  hidden: { display: 'none' },
});
