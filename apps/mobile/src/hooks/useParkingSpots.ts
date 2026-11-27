import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { listParkingSpots } from '@/api/parkingSpots';
import { spotKeys } from '@/api/queryKeys';
import type { SpotQuery } from '@/api/spotQuery';

export const useParkingSpots = () =>
  useQuery({ queryKey: spotKeys.list(), queryFn: () => listParkingSpots() });

export const useWindowSpots = (query: SpotQuery, enabled: boolean) =>
  useQuery({
    queryKey: spotKeys.list(query),
    queryFn: () => listParkingSpots(query),
    enabled,
    staleTime: 0,
    placeholderData: keepPreviousData,
  });

export function useSpotLabel(spotId: string | undefined): string | undefined {
  const { data } = useParkingSpots();
  return spotId ? (data?.find((spot) => spot.id === spotId)?.label ?? spotId) : undefined;
}
