import type { HttpRequest } from '@azure/functions';
import { ValidationError } from '../errors';

export async function readJsonBody(request: HttpRequest): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ValidationError('Request body must be valid JSON');
  }
}
