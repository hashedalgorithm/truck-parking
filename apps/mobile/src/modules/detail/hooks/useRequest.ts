import { useQuery } from '@tanstack/react-query';
import { requestKeys } from '@/api/queryKeys';
import { getRequest } from '@/api/requests';

export const useRequest = (id: string) =>
  useQuery({ queryKey: requestKeys.detail(id), queryFn: () => getRequest(id) });
