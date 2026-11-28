import { z } from 'zod';

export const DEFAULT_OLLAMA_MODEL = 'gemma4:e2b';

const configSchema = z.object({
  OLLAMA_BASE_URL: z.url().default('http://localhost:11434'),
  OLLAMA_MODEL: z.string().min(1).default(DEFAULT_OLLAMA_MODEL),
  OLLAMA_THINK: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  OLLAMA_EMBED_MODEL: z.string().min(1).default('nomic-embed-text'),
  API_BASE_URL: z.url().default('http://localhost:7071/api'),
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8787),
  ALLOWED_ORIGINS: z.string().default('http://localhost:8081'),
  LLM_TIMEOUT_MS: z.coerce.number().int().positive().default(60_000),
  API_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
  MAX_AGENT_ITERATIONS: z.coerce.number().int().min(1).max(12).default(6),
  UNUSUAL_MIN_HOURS: z.coerce.number().positive().default(24),
  RAG_TOP_K: z.coerce.number().int().min(1).max(10).default(3),
});

export type Config = Omit<z.infer<typeof configSchema>, 'ALLOWED_ORIGINS'> & {
  allowedOrigins: string[];
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = configSchema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
    throw new Error(`Invalid assistant configuration: ${problems.join('; ')}`);
  }
  const { ALLOWED_ORIGINS, ...rest } = parsed.data;
  return { ...rest, allowedOrigins: ALLOWED_ORIGINS.split(',').map((o) => o.trim()) };
}
