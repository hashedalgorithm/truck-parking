import { API_URL } from './config';
import { ApiRequestError, internalError, isApiError } from './errors';

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

export async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw internalError('Network request failed');
  }

  const body = await readJson(response);
  if (response.ok) return body;
  throw isApiError(body)
    ? new ApiRequestError(body)
    : internalError(`Request failed with status ${response.status}`);
}
