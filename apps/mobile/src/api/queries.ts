import { requestKeys, spotKeys } from '@/api/queryKeys';
import type { SpotQuery } from '@/api/spotQuery';
import {
  createRequest,
  deleteRequest,
  getAssistantHealth,
  getParkingSpots,
  getRequest,
  getRequests,
  postChat,
  updateRequestStatus,
} from '@/api/queryFunctions';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AssistantChatResponse,
  AssistantMessage,
  CreateParkingRequestInput,
  ParkingRequest,
  UpdateStatusInput,
} from '@truck-parking/shared';

export const useGetRequests = () =>
  useQuery({ queryKey: requestKeys.list(), queryFn: getRequests });

export const useGetRequest = (id: string) =>
  useQuery({
    queryKey: requestKeys.detail(id),
    queryFn: () => getRequest(id),
    refetchOnMount: 'always',
  });

export const useGetParkingSpots = () =>
  useQuery({ queryKey: spotKeys.list(), queryFn: () => getParkingSpots() });

export const useGetWindowSpots = (query: SpotQuery, enabled: boolean) =>
  useQuery({
    queryKey: spotKeys.list(query),
    queryFn: () => getParkingSpots(query),
    enabled,
    staleTime: 0,
    refetchOnMount: 'always',
    placeholderData: keepPreviousData,
  });

export function useSpotLabel(spotId: string | undefined): string | undefined {
  const { data } = useGetParkingSpots();
  return spotId ? (data?.find((spot) => spot.id === spotId)?.label ?? spotId) : undefined;
}

export function useUpdateRequestStatus(id: string) {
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
      void queryClient.invalidateQueries({ queryKey: requestKeys.list() });
      void queryClient.invalidateQueries({ queryKey: spotKeys.all });
      return queryClient.invalidateQueries({ queryKey: requestKeys.detail(id) });
    },
  });
}

export const ASSISTANT_CHAT_KEY = ['assistant', 'chat'] as const;

export const useAssistantChat = () =>
  useMutation<AssistantChatResponse, Error, AssistantMessage[]>({
    mutationKey: ASSISTANT_CHAT_KEY,
    mutationFn: postChat,
  });

export function useCreateRequest() {
  const queryClient = useQueryClient();

  return useMutation<ParkingRequest, Error, CreateParkingRequestInput>({
    mutationFn: createRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: requestKeys.list() }),
  });
}

export function useDeleteRequest() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: deleteRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: requestKeys.list() });
      void queryClient.invalidateQueries({ queryKey: spotKeys.all });
    },
  });
}

export const useGetAssistantHealth = () =>
  useQuery({
    queryKey: ['assistant', 'health'],
    queryFn: getAssistantHealth,
    retry: false,
    staleTime: 60_000,
  });
