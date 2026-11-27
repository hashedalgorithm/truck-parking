import { app, type HttpRequest, type HttpResponseInit } from '@azure/functions';

export async function health(_request: HttpRequest): Promise<HttpResponseInit> {
  return { status: 200, jsonBody: { status: 'ok' } };
}

app.http('health', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'health',
  handler: health,
});
