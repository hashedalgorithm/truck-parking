import { StyleSheet, View } from 'react-native';
import { useHome } from '../../hooks/useHome';
import { ErrorState } from '../ErrorState/ErrorState';
import { HomeHeader } from '../HomeHeader/HomeHeader';
import { RefreshErrorBanner } from '../RefreshErrorBanner/RefreshErrorBanner';
import { RequestList } from '../RequestList/RequestList';
import { RequestListSkeleton } from '../RequestListSkeleton/RequestListSkeleton';
import { StatusFilterBar } from '../StatusFilterBar/StatusFilterBar';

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
