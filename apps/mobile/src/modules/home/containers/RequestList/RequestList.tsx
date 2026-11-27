import type { ParkingRequest } from '@truck-parking/shared';
import { FlatList, type ListRenderItemInfo, RefreshControl, StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/constants/theme';
import { useHome } from '../../hooks/useHome';
import { EmptyState } from '../EmptyState/EmptyState';
import { RequestCard } from '../RequestCard/RequestCard';

export function RequestList() {
  const { visibleRequests, refreshing, refresh } = useHome();

  return (
    <FlatList
      data={visibleRequests}
      keyExtractor={(request) => request.id}
      renderItem={renderItem}
      ItemSeparatorComponent={Separator}
      ListEmptyComponent={EmptyState}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />
      }
    />
  );
}

const renderItem = ({ item }: ListRenderItemInfo<ParkingRequest>) => <RequestCard request={item} />;

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  content: { paddingTop: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  separator: { height: spacing.md },
});
