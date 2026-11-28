import type { AssistantSuggestion, ParkingRequest } from '@truck-parking/shared';

export type ChatMessage = {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  requests?: ParkingRequest[];
  suggestion?: AssistantSuggestion;
  examples?: string[];
};
