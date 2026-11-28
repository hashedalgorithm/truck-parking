import { describe, expect, it } from 'vitest';
import { createAssistant, type AssistantDeps } from './assistant';
import { loadConfig } from './config';
import { createProviderRouter, type ProviderMode } from './llm/router';
import { createRulesProvider } from './llm/rules/provider';
import { LlmUnavailableError } from './llm/types';
import { createKeywordRetriever } from './rag/keyword-retriever';
import { fakeApi, request, scriptedLlm } from './test-support';

const requests = [request({ id: 'r1', status: 'pending' })];

function build(mode: ProviderMode, ollama = scriptedLlm([])) {
  const router = createProviderRouter({ mode, ollama, rules: createRulesProvider() });
  const deps: AssistantDeps = {
    config: loadConfig({}),
    router,
    api: fakeApi(requests),
    vectorRetriever: undefined,
    keywordRetriever: createKeywordRetriever([]),
    docs: [],
    skills: [],
    basePrompt: 'prompt',
  };
  return createAssistant(deps);
}

const ask = [{ role: 'user' as const, content: 'Which requests are pending?' }];

describe('assistant provider selection', () => {
  it('answers with the rules provider when Ollama is missing (auto)', async () => {
    const ollama = {
      ...scriptedLlm([]),
      status: async () => ({ available: false, modelPresent: false }),
    };
    const response = await build('auto', ollama).chat(ask);
    expect(response).toMatchObject({ provider: 'rules', fallback: true });
    expect(response.requests.map((r) => r.id)).toEqual(['r1']);
  });

  it('falls back mid-request when Ollama fails after being detected', async () => {
    const ollama = scriptedLlm([new LlmUnavailableError('gone')]);
    const response = await build('auto', ollama).chat(ask);
    expect(response).toMatchObject({ provider: 'rules', fallback: true });
  });

  it('uses rules without fallback in rules mode', async () => {
    expect(await build('rules').chat(ask)).toMatchObject({ provider: 'rules', fallback: false });
  });

  it('surfaces the error in ollama mode', async () => {
    const ollama = scriptedLlm([new LlmUnavailableError('gone')]);
    await expect(build('ollama', ollama).chat(ask)).rejects.toThrow(LlmUnavailableError);
  });
});
