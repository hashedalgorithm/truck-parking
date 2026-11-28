import { describe, expect, it } from 'vitest';
import { scriptedLlm } from '../test-support';
import { createProviderRouter } from './router';
import type { LlmProvider } from './types';

const rules = scriptedLlm([]);
const ollama = (available: boolean, modelPresent: boolean): LlmProvider & { checks: number } => {
  const provider = {
    ...scriptedLlm([]),
    checks: 0,
    async status() {
      provider.checks += 1;
      return { available, modelPresent };
    },
  };
  return provider;
};

describe('provider router', () => {
  it('auto uses Ollama when it is up with the model', async () => {
    const router = createProviderRouter({ mode: 'auto', ollama: ollama(true, true), rules });
    expect(await router.resolve()).toMatchObject({ name: 'ollama', fallback: false });
  });

  it.each([
    [false, false],
    [true, false],
  ])('auto falls back to rules (up=%s, model=%s)', async (up, present) => {
    const router = createProviderRouter({ mode: 'auto', ollama: ollama(up, present), rules });
    expect(await router.resolve()).toMatchObject({ name: 'rules', fallback: true });
    expect(router.fallback()).toMatchObject({ name: 'rules', fallback: true });
  });

  it('rules mode never asks Ollama and is not a fallback', async () => {
    const o = ollama(true, true);
    const router = createProviderRouter({ mode: 'rules', ollama: o, rules });
    expect(await router.resolve()).toMatchObject({ name: 'rules', fallback: false });
    expect(await router.health()).toMatchObject({ active: { name: 'rules' } });
    expect(o.checks).toBe(0);
  });

  it('ollama mode never falls back', async () => {
    const router = createProviderRouter({ mode: 'ollama', ollama: ollama(false, false), rules });
    expect(await router.resolve()).toMatchObject({ name: 'ollama' });
    expect(router.fallback()).toBeUndefined();
  });

  it('skips Ollama for the TTL after it was marked unavailable', async () => {
    let now = 0;
    const o = ollama(true, true);
    const router = createProviderRouter({
      mode: 'auto',
      ollama: o,
      rules,
      ttlMs: 1000,
      clock: () => now,
    });
    await router.resolve();
    router.markUnavailable();
    expect(await router.resolve()).toMatchObject({ name: 'rules', fallback: true });
    expect(o.checks).toBe(1);
    now = 2000;
    expect(await router.resolve()).toMatchObject({ name: 'ollama' });
  });

  it('caches the availability check for a short time', async () => {
    let now = 0;
    const o = ollama(true, true);
    const router = createProviderRouter({
      mode: 'auto',
      ollama: o,
      rules,
      ttlMs: 1000,
      clock: () => now,
    });
    await router.resolve();
    await router.resolve();
    expect(o.checks).toBe(1);
    now = 2000;
    await router.resolve();
    expect(o.checks).toBe(2);
  });
});
