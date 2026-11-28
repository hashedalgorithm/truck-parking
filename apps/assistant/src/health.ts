import type { AssistantHealth } from '@truck-parking/shared';
import type { ApiClient } from './api/client';
import type { LlmProvider } from './llm/types';

export function createHealthReporter(
  llm: Pick<LlmProvider, 'model' | 'status'>,
  api: Pick<ApiClient, 'isReachable'>,
) {
  return async (): Promise<AssistantHealth> => {
    const [{ available, modelPresent }, apiReachable] = await Promise.all([
      llm.status(),
      api.isReachable(),
    ]);
    return {
      status: available && modelPresent && apiReachable ? 'ok' : 'degraded',
      ollama: available ? 'up' : 'down',
      model: llm.model,
      modelAvailable: modelPresent,
      apiReachable,
    };
  };
}
