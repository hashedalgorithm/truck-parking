import { describe, expect, it } from 'vitest';
import { createHealthReporter } from './health';

const report = (available: boolean, modelPresent: boolean, apiReachable: boolean) =>
  createHealthReporter(
    { model: 'm', status: async () => ({ available, modelPresent }) },
    { isReachable: async () => apiReachable },
  )();

describe('health reporter', () => {
  it('is ok only when Ollama, the model and the API are all available', async () => {
    expect(await report(true, true, true)).toEqual({
      status: 'ok',
      ollama: 'up',
      model: 'm',
      modelAvailable: true,
      apiReachable: true,
    });
  });

  it.each([
    [false, false, true],
    [true, false, true],
    [true, true, false],
  ])('is degraded for up=%s model=%s api=%s', async (up, model, api) => {
    expect((await report(up, model, api)).status).toBe('degraded');
  });
});
