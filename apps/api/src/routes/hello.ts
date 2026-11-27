// A "hello world" Azure Function (v4 Node programming model) for learning.
//
// Key idea: there is no server here. We never call app.listen(). Instead, each
// `app.http(...)` call at the bottom REGISTERS a handler with the Functions
// host. The host (started by `func start`) is the real web server: it loads
// the files matched by the `main` glob in package.json, collects the
// registrations, listens on port 7071, and routes incoming requests to the
// matching handler. Routes are served under the "/api" prefix by default.
import {
  app,
  type HttpRequest,
  type HttpResponseInit,
  type InvocationContext,
} from '@azure/functions';

// Pure helper: easy to unit test because it knows nothing about HTTP.
export function greet(name: string | null | undefined): { message: string } {
  const trimmed = name?.trim();
  return { message: `Hello, ${trimmed ? trimmed : 'world'}!` };
}

// HANDLER: the function that runs once per request.
//  - HttpRequest: the incoming request (query, params, headers, body helpers).
//  - InvocationContext: per-invocation info and logging (context.log).
//  - HttpResponseInit: a plain object describing the response (status, body).
//    `jsonBody` is serialized to JSON and Content-Type is set for you.
export async function helloGet(
  request: HttpRequest,
  context: InvocationContext,
): Promise<HttpResponseInit> {
  context.log(`GET ${request.url}`); // shows up in the `func start` terminal
  return { status: 200, jsonBody: greet(request.query.get('name')) };
}

// POST reads a JSON body like {"name": "Ada"}. request.json() is async and
// throws on invalid JSON, so we turn that into a 400 instead of a 500.
export async function helloPost(
  request: HttpRequest,
  context: InvocationContext,
): Promise<HttpResponseInit> {
  context.log(`POST ${request.url}`);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { status: 400, jsonBody: { error: 'Body must be valid JSON' } };
  }
  const name =
    typeof body === 'object' && body !== null && 'name' in body
      ? (body as { name: unknown }).name
      : undefined;
  return { status: 200, jsonBody: greet(typeof name === 'string' ? name : undefined) };
}

// Route parameter: for /api/hello/{name}, the host fills request.params.name.
export async function helloByName(
  request: HttpRequest,
  context: InvocationContext,
): Promise<HttpResponseInit> {
  context.log(`GET by route param: ${request.params.name}`);
  return { status: 200, jsonBody: greet(request.params.name) };
}

// REGISTRATION: tells the host "this function exists, here is how to trigger it".
//  - first arg: unique function name (shown in logs and the Azure portal)
//  - methods: allowed HTTP verbs
//  - route: path after /api (so this one is /api/hello)
//  - authLevel 'anonymous': no function key required (fine for local/learning)
//  - handler: the code to run
app.http('helloGetPost', {
  methods: ['GET', 'POST'],
  authLevel: 'anonymous',
  route: 'hello',
  // One registration can serve several methods; branch on request.method.
  handler: (request, context) =>
    request.method === 'POST' ? helloPost(request, context) : helloGet(request, context),
});

// "{name}" in the route is a path parameter, read via request.params.name.
app.http('helloByName', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'hello/{name}',
  handler: helloByName,
});
