import { API_URL, REQUEST_TIMEOUT_MS } from './config';
import { ApiRequestError, internalError, isApiError } from './errors';

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

export async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal });
  } catch {
    throw internalError('Network request failed or timed out');
  } finally {
    clearTimeout(timeout);
  }

  const body = await readJson(response);
  if (response.ok) return body;
  throw isApiError(body)
    ? new ApiRequestError(body)
    : internalError(`Request failed with status ${response.status}`);
}
