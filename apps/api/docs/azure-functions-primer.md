# Azure Functions primer (v4 Node model)

How the pieces map in `apps/api`:

- `host.json`: settings for the Functions host (the server process), no extension bundle is configured (plain HTTP triggers do not need one).
- `local.settings.json`: local-only env vars (`FUNCTIONS_WORKER_RUNTIME=node`, CORS). Not deployed; copy from `local.settings.sample.json`.
- `app.http(name, {...})`: registers a function (route, methods, auth, handler). It does not start anything.
- `package.json` `main`: glob (`dist/src/routes/*.js`) of compiled files the host loads to find registrations. New route files must live in `src/routes/`.
- `func start` (`npm start`): runs the host on port 7071, builds first, routes `/api/*` to handlers.

See `src/routes/hello.ts` for a commented example.

```sh
curl "http://localhost:7071/api/hello?name=Ada"
curl -X POST http://localhost:7071/api/hello -H 'Content-Type: application/json' -d '{"name":"Bob"}'
curl http://localhost:7071/api/hello/Cy
```

| Concept      | Express                         | Azure Functions v4                         |
| ------------ | ------------------------------- | ------------------------------------------ |
| Server       | `app.listen(port)`              | Host (`func start`) listens for you        |
| Route        | `app.get('/x/:id', fn)`         | `app.http('x', { route: 'x/{id}' })`       |
| Request/resp | `req`, `res.json()`             | `HttpRequest`, return `{ jsonBody }`       |
| Params/query | `req.params.id`, `req.query.id` | `request.params.id`, `request.query.get()` |
| Logging      | `console.log`                   | `context.log`                              |
