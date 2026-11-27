import { isRecord } from '@/api/guards';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:7071/api';
const REQUEST_TIMEOUT_MS = 10_000;

export const withBaseUrl = (path: string) =>
  `${API_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

const messageOf = (body: unknown): string =>
  isRecord(body) && typeof body.message === 'string' ? body.message : 'Request failed';

export async function apiFetch(path: string, init?: RequestInit): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(withBaseUrl(path), { ...init, signal: controller.signal });
  } catch {
    throw new Error('Couldn’t reach the server. Check your connection.');
  } finally {
    clearTimeout(timeout);
  }

  const body = await readJson(response);
  if (!response.ok) throw new Error(messageOf(body));
  return body;
}
