import { describe, expect, it } from 'vitest';
import { createHealthReporter } from './health';
import type { ProviderRouter } from './llm/router';
import { scriptedLlm } from './test-support';

const llm = scriptedLlm([]);

const router = (health: Awaited<ReturnType<ProviderRouter['health']>>): ProviderRouter => ({
  resolve: async () => health.active,
  fallback: () => undefined,
  markUnavailable: () => undefined,
  health: async () => health,
});

const api = (reachable: boolean) => ({ isReachable: async () => reachable });

describe('health reporter', () => {
  it('is ok on the rules fallback even without Ollama', async () => {
    const report = createHealthReporter(
      router({
        ollamaUp: false,
        modelPresent: false,
        active: { llm, name: 'rules', fallback: true },
      }),
      api(true),
      'm',
    )();
    expect(await report).toMatchObject({
      status: 'ok',
      ollama: 'down',
      provider: 'rules',
      fallback: true,
      modelAvailable: false,
    });
  });

  it('is degraded when Ollama is forced but the model is missing', async () => {
    const report = await createHealthReporter(
      router({
        ollamaUp: true,
        modelPresent: false,
        active: { llm, name: 'ollama', fallback: false },
      }),
      api(true),
      'm',
    )();
    expect(report).toMatchObject({ status: 'degraded', ollama: 'up', provider: 'ollama' });
  });

  it('is degraded when the API is unreachable', async () => {
    const report = await createHealthReporter(
      router({
        ollamaUp: true,
        modelPresent: true,
        active: { llm, name: 'ollama', fallback: false },
      }),
      api(false),
      'm',
    )();
    expect(report).toMatchObject({ status: 'degraded', apiReachable: false });
  });
});
