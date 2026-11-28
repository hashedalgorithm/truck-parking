import { useGetParkingSpots, useGetWindowSpots } from '@/api/queries';
import type { ParkingRequest } from '@truck-parking/shared';
import { useState } from 'react';

const REQUIRED_MESSAGE = 'Select a parking spot.';

export type SpotSelection = ReturnType<typeof useSpotSelection>;

export function useSpotSelection(request: ParkingRequest, enabled: boolean, suggestedId?: string) {
  const { data: allSpots } = useGetParkingSpots();
  const [zone, setZone] = useState<string>();
  const [pickedId, setPickedId] = useState(suggestedId);
  const [error, setError] = useState<string>();
  const windowSpots = useGetWindowSpots(
    { from: request.requestedFrom, until: request.requestedUntil, zone },
    enabled,
  );

  const zones = [...new Set((allSpots ?? []).map((spot) => spot.zone))].sort();
  const spotId = windowSpots.data?.some((spot) => spot.id === pickedId && spot.available)
    ? pickedId
    : undefined;

  return {
    zones,
    zone,
    setZone,
    windowSpots,
    spotId,
    error,
    select: (id: string) => {
      setPickedId(id);
      setError(undefined);
    },
    validate: () => {
      if (!spotId) setError(REQUIRED_MESSAGE);
      return spotId;
    },
    reset: () => {
      setPickedId(undefined);
      setZone(undefined);
      setError(undefined);
    },
  };
}
