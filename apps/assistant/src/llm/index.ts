import type { Config } from '../config';
import { createOllamaProvider } from './ollama';
import type { LlmProvider } from './types';

// Single switch point for plugging in another provider.
export function createLlmProvider(config: Config): LlmProvider {
  return createOllamaProvider(config);
}
