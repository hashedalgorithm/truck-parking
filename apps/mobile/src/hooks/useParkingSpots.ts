import { useQuery } from '@tanstack/react-query';
import { listParkingSpots } from '@/api/parkingSpots';
import { spotKeys } from '@/api/queryKeys';

export const useParkingSpots = () =>
  useQuery({ queryKey: spotKeys.list(), queryFn: listParkingSpots });

export function useSpotLabel(spotId: string | undefined): string | undefined {
  const { data } = useParkingSpots();
  return spotId ? (data?.find((spot) => spot.id === spotId)?.label ?? spotId) : undefined;
}
