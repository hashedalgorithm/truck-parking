import type { Config } from '../config';
import { createOllamaProvider } from './ollama';
import { createProviderRouter, type ProviderRouter } from './router';
import { createRulesProvider } from './rules/provider';
import type { LlmProvider } from './types';

// Single switch point for plugging in another provider.
export function createOllama(config: Config): LlmProvider {
  return createOllamaProvider(config);
}

export function createRouter(config: Config, ollama: LlmProvider): ProviderRouter {
  return createProviderRouter({
    mode: config.ASSISTANT_PROVIDER,
    ollama,
    rules: createRulesProvider(),
  });
}
