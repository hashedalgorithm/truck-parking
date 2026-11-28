import { isRecord } from '@/api/guards';

export type Service = { url: string; name: string; timeoutMs: number };

export const API_SERVICE: Service = {
  url: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:7071/api',
  name: 'the server',
  timeoutMs: 10_000,
};

export const ASSISTANT_SERVICE: Service = {
  url: process.env.EXPO_PUBLIC_ASSISTANT_URL ?? 'http://localhost:8787',
  name: 'the assistant',
  timeoutMs: 120_000,
};

export const withBaseUrl = (path: string, { url } = API_SERVICE) =>
  `${url.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

const messageOf = (body: unknown): string =>
  isRecord(body) && typeof body.message === 'string' ? body.message : 'Request failed';

export async function apiFetch(
  path: string,
  init?: RequestInit,
  service = API_SERVICE,
): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), service.timeoutMs);
  let response: Response;
  try {
    response = await fetch(withBaseUrl(path, service), { ...init, signal: controller.signal });
  } catch {
    throw new Error(`Couldn't reach ${service.name}. Check your connection and try again.`);
  } finally {
    clearTimeout(timeout);
  }

  const body = await readJson(response);
  if (!response.ok) throw new Error(messageOf(body));
  return body;
}
