import type { AssistantHealth } from '@truck-parking/shared';
import type { ApiClient } from './api/client';
import type { ProviderRouter } from './llm/router';

export function createHealthReporter(
  router: ProviderRouter,
  api: Pick<ApiClient, 'isReachable'>,
  model: string,
) {
  return async (): Promise<AssistantHealth> => {
    const [{ ollamaUp, modelPresent, active }, apiReachable] = await Promise.all([
      router.health(),
      api.isReachable(),
    ]);
    const usable = active.name === 'rules' || (ollamaUp && modelPresent);
    return {
      status: usable && apiReachable ? 'ok' : 'degraded',
      ollama: ollamaUp ? 'up' : 'down',
      model,
      modelAvailable: modelPresent,
      apiReachable,
      provider: active.name,
      fallback: active.fallback,
    };
  };
}
