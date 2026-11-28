import { useGetRequests } from '@/api/queries';
import { AskAssistantButton } from '@/components/AskAssistantButton';
import { useLayout } from '@/hooks/useLayout';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { StatusFilter } from '@/modules/home/types';
import { ErrorState } from '@/modules/home/containers/ErrorState';
import { HomeHeader } from '@/modules/home/containers/HomeHeader';
import { RefreshErrorBanner } from '@/modules/home/containers/RefreshErrorBanner';
import { RequestList } from '@/modules/home/containers/RequestList';
import { RequestListSkeleton } from '@/modules/home/containers/RequestListSkeleton';
import { StatusFilterBar } from '@/modules/home/containers/StatusFilterBar';

export function HomeContent() {
  const { data, status, error, isRefetching, isRefetchError, refetch } = useGetRequests();
  const { isWide } = useLayout();
  const [filter, setFilter] = useState<StatusFilter>('all');

  const visible = (data ?? []).filter((request) => filter === 'all' || request.status === filter);

  return (
    <View style={styles.container}>
      <HomeHeader
        filter={filter}
        refetch={() => void refetch()}
        requestsLength={visible.length}
        status={data ? 'success' : status}
      />
      <StatusFilterBar filter={filter} setFilter={setFilter} />
      {isRefetchError && <RefreshErrorBanner message={error.message} />}
      {status === 'pending' && <RequestListSkeleton />}
      {status === 'error' && !data && (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      )}
      {data && (
        <RequestList
          requests={visible}
          isRefetching={isRefetching}
          refetch={() => void refetch()}
          filter={filter}
          onShowAll={() => setFilter('all')}
        />
      )}
      {!isWide && <AskAssistantButton variant="floating" />}
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, minHeight: 0 } });
