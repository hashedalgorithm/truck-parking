import { describe, expect, it } from 'vitest';
import { loadConfig } from './config';

describe('loadConfig', () => {
  it('applies defaults', () => {
    const config = loadConfig({});
    expect(config).toMatchObject({
      OLLAMA_BASE_URL: 'http://localhost:11434',
      OLLAMA_MODEL: 'llama3.1:8b',
      OLLAMA_EMBED_MODEL: 'nomic-embed-text',
      API_BASE_URL: 'http://localhost:7071/api',
      PORT: 8787,
      ASSISTANT_PROVIDER: 'auto',
      UNUSUAL_MIN_HOURS: 24,
      HOST: '127.0.0.1',
      allowedOrigins: ['http://localhost:8081'],
    });
  });

  it('reads overrides and splits origins', () => {
    const config = loadConfig({ PORT: '9000', ALLOWED_ORIGINS: 'http://a.test, http://b.test' });
    expect(config.PORT).toBe(9000);
    expect(config.allowedOrigins).toEqual(['http://a.test', 'http://b.test']);
  });

  it('rejects invalid values with a readable message', () => {
    expect(() => loadConfig({ PORT: 'abc' })).toThrow(/PORT/);
    expect(() => loadConfig({ ASSISTANT_PROVIDER: 'gpt' })).toThrow(/ASSISTANT_PROVIDER/);
    expect(() => loadConfig({ OLLAMA_BASE_URL: 'nope' })).toThrow(/OLLAMA_BASE_URL/);
  });
});
