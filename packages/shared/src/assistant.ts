import type { ParkingRequest, ParkingRequestStatus } from './types';

export type AssistantMessage = { role: 'user' | 'assistant'; content: string };

export type AssistantChatRequest = { messages: AssistantMessage[] };

export type AssistantSuggestion = {
  requestId: string;
  status: ParkingRequestStatus;
  parkingSpotId?: string;
  reason: string;
};

export type AssistantProviderName = 'ollama' | 'rules';

export type AssistantChatResponse = {
  message: string;
  requests: ParkingRequest[];
  suggestion?: AssistantSuggestion;
  examples?: string[];
  provider?: AssistantProviderName;
  fallback?: boolean;
};

export type AssistantHealth = {
  status: 'ok' | 'degraded';
  ollama: 'up' | 'down';
  model: string;
  modelAvailable?: boolean;
  apiReachable: boolean;
  provider?: AssistantProviderName;
  fallback?: boolean;
};
