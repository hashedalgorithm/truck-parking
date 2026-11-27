import type { SpotQuery } from '@/api/spotQuery';

export const spotKeys = {
  all: ['parking-spots'] as const,
  list: (query: SpotQuery = {}) => [...spotKeys.all, query] as const,
};

export const requestKeys = {
  all: ['requests'] as const,
  list: () => [...requestKeys.all, 'list'] as const,
  detail: (id: string) => [...requestKeys.all, 'detail', id] as const,
};
