import type { AssistantProviderName } from '@truck-parking/shared';
import type { LlmProvider } from './types';

export type ProviderMode = 'auto' | 'ollama' | 'rules';

export type ActiveProvider = { llm: LlmProvider; name: AssistantProviderName; fallback: boolean };

export type ProviderHealth = {
  ollamaUp: boolean;
  modelPresent: boolean;
  active: ActiveProvider;
};

export type ProviderRouter = {
  resolve(): Promise<ActiveProvider>;
  fallback(): ActiveProvider | undefined;
  markUnavailable(): void;
  health(): Promise<ProviderHealth>;
};

export function createProviderRouter(options: {
  mode: ProviderMode;
  ollama: LlmProvider;
  rules: LlmProvider;
  ttlMs?: number;
  clock?: () => number;
}): ProviderRouter {
  const { mode, ollama, rules } = options;
  const ttlMs = options.ttlMs ?? 5000;
  const clock = options.clock ?? Date.now;
  const ollamaActive: ActiveProvider = { llm: ollama, name: 'ollama', fallback: false };
  const rulesActive: ActiveProvider = { llm: rules, name: 'rules', fallback: false };
  const rulesFallback: ActiveProvider = { llm: rules, name: 'rules', fallback: true };

  let cached: { at: number; ready: boolean } | undefined;

  async function ollamaReady(fresh: boolean): Promise<{ up: boolean; present: boolean }> {
    const status = await ollama.status();
    const ready = status.available && status.modelPresent;
    if (!fresh) cached = { at: clock(), ready };
    return { up: status.available, present: status.modelPresent };
  }

  async function select(): Promise<ActiveProvider> {
    if (mode === 'rules') return rulesActive;
    if (mode === 'ollama') return ollamaActive;
    if (cached && clock() - cached.at < ttlMs) return cached.ready ? ollamaActive : rulesFallback;
    const { up, present } = await ollamaReady(false);
    return up && present ? ollamaActive : rulesFallback;
  }

  return {
    resolve: select,
    fallback: () => (mode === 'auto' ? rulesFallback : undefined),
    markUnavailable() {
      cached = { at: clock(), ready: false };
    },
    async health() {
      const { up, present } =
        mode === 'rules' ? { up: false, present: false } : await ollamaReady(true);
      const active =
        mode === 'rules'
          ? rulesActive
          : mode === 'ollama'
            ? ollamaActive
            : up && present
              ? ollamaActive
              : rulesFallback;
      return { ollamaUp: up, modelPresent: present, active };
    },
  };
}
