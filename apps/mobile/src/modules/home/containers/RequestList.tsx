import { Separator } from '@/components/ui/Separator';
import { colors, sizes, spacing } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import type { ParkingRequest } from '@truck-parking/shared';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, type ListRenderItemInfo, RefreshControl, StyleSheet } from 'react-native';
import type { StatusFilter } from '@/modules/home/types';
import { EmptyState } from '@/modules/home/containers/EmptyState';
import { RequestCard } from '@/modules/home/containers/RequestCard';
interface RequestListProps {
  requests: ParkingRequest[];
  isRefetching: boolean;
  refetch: () => void;
  filter: StatusFilter;
  onShowAll: () => void;
}

export function RequestList({
  requests,
  isRefetching,
  refetch,
  filter,
  onShowAll,
}: RequestListProps) {
  const router = useRouter();
  const { isWide } = useLayout();
  const { id: selectedId } = useGlobalSearchParams<{ id?: string }>();

  const select = useCallback(
    (id: string) => {
      const href = { pathname: '/requests/[id]', params: { id } } as const;
      return isWide ? router.replace(href) : router.push(href);
    },
    [router, isWide],
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ParkingRequest>) => (
      <RequestCard request={item} selected={item.id === selectedId} onPress={select} />
    ),
    [select, selectedId],
  );

  return (
    <FlatList
      data={requests}
      keyExtractor={(request) => request.id}
      renderItem={renderItem}
      ItemSeparatorComponent={Separator}
      ListEmptyComponent={<EmptyState filter={filter} onShowAll={onShowAll} />}
      contentContainerStyle={styles.content}
      refreshControl={
        isWide ? undefined : (
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        )
      }
    />
  );
}
const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: sizes.fab + spacing.xxl,
  },
});
