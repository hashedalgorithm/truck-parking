import { ApiRequestError, errorFromStatus, internalError, isApiError } from '@/api/errors';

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

export async function apiFetch(path: string, init?: RequestInit): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(withBaseUrl(path), { ...init, signal: controller.signal });
  } catch {
    throw internalError('Network request failed or timed out');
  } finally {
    clearTimeout(timeout);
  }

  const body = await readJson(response);
  if (response.ok) return body;
  throw isApiError(body) ? new ApiRequestError(body) : errorFromStatus(response.status);
}
