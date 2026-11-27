import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ParkingRequest, UpdateStatusInput } from '@truck-parking/shared';
import { requestKeys, spotKeys } from '@/api/queryKeys';
import { updateRequestStatus } from '@/api/requests';

export function useUpdateStatus(id: string) {
  const queryClient = useQueryClient();

  return useMutation<ParkingRequest, Error, UpdateStatusInput>({
    mutationFn: (input) => updateRequestStatus(id, input),
    onSuccess: (updated) => {
      queryClient.setQueryData(requestKeys.detail(id), updated);
      queryClient.setQueryData<ParkingRequest[]>(requestKeys.list(), (list) =>
        list?.map((request) => (request.id === id ? updated : request)),
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: requestKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: requestKeys.list() });
      void queryClient.invalidateQueries({ queryKey: spotKeys.list() });
    },
  });
}
