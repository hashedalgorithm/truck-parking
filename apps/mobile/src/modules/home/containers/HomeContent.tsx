import { StyleSheet, View } from 'react-native';
import { useHome } from '../hooks/useHome';
import { ErrorState } from './ErrorState';
import { HomeHeader } from './HomeHeader';
import { RefreshErrorBanner } from './RefreshErrorBanner';
import { RequestList } from './RequestList';
import { RequestListSkeleton } from './RequestListSkeleton';
import { StatusFilterBar } from './StatusFilterBar';

export function HomeContent() {
  const { state, refreshFailed } = useHome();

  return (
    <View style={styles.container}>
      <HomeHeader />
      <StatusFilterBar />
      {state === 'success' && refreshFailed && <RefreshErrorBanner />}
      {state === 'loading' && <RequestListSkeleton />}
      {state === 'error' && <ErrorState />}
      {state === 'success' && <RequestList />}
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1 } });
