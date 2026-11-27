# Truck Parking Requests

Monorepo for a truck parking request manager: Azure Functions API, Expo mobile app, shared types.

## Prerequisites

- Node.js 22 (`.nvmrc`; `nvm use`), npm 10+ (enforced via `engine-strict` in `.npmrc`)
- Azure Functions Core Tools v4 is installed as a devDependency of `apps/api` (downloaded on `npm install`).
  If the ~600MB download is interrupted, `func` will be missing; run `npm rebuild azure-functions-core-tools` to retry, or install it manually: https://learn.microsoft.com/azure/azure-functions/functions-run-local
- Mobile native: Expo Go on a device, or Xcode / Android Studio for simulators
- No Azure account or storage emulator needed for the API (`AzureWebJobsStorage` is empty).

## Install

```
npm install
cp apps/api/local.settings.sample.json apps/api/local.settings.json   # Windows: copy
```

## Run

API (http://localhost:7071/api/requests, contract in `apps/api/docs/api.md`):

```
npm run dev:api
```

Mobile:

```
npm run dev:web      # browser
npm run dev:mobile   # Expo dev server; press i / a, or scan the QR code with Expo Go
```

Other: `npm test`, `npm run typecheck`, `npm run lint`, `npm run format`, `npm run format:check`, `npm run build`.

## Layout

```
apps/api          Azure Functions (Node, TypeScript, v4 model), Vitest
apps/mobile       Expo + expo-router app (web + native)
packages/shared   @truck-parking/shared: types and constants, built to `dist`
```

One npm-workspaces monorepo so the API and the app share a single source of truth for the data contract.

Note: `@truck-parking/shared` is compiled with `tsc` to `dist` (CommonJS) so the Functions runtime can load it.
The api and mobile scripts build it first automatically; `npm run build` builds everything.

## API

Base `http://localhost:7071/api`. Full contract: [apps/api/docs/api.md](apps/api/docs/api.md).

| Method | Route                   | Success |
| ------ | ----------------------- | ------- |
| GET    | `/requests`             | 200     |
| GET    | `/requests/{id}`        | 200     |
| POST   | `/requests`             | 201     |
| PATCH  | `/requests/{id}/status` | 200     |
| DELETE | `/requests/{id}`        | 204     |
| GET    | `/parking-spots`        | 200     |

Errors share one shape, `{ code, message, details? }`: 400 `VALIDATION_ERROR`, 404 `NOT_FOUND`, 409 `INVALID_TRANSITION` or `SPOT_UNAVAILABLE`, 500 `INTERNAL_ERROR`.

## Architecture

```
routes -> middleware (withErrorHandling) -> services -> domain + repositories
                 schemas (zod) parse input at the route edge
```

- `routes`: thin HTTP handlers; parse, call the service, shape the response.
- `schemas`: zod parses `unknown` bodies into typed input; no casts.
- `services`: orchestrate repository and domain; throw typed errors.
- `domain`: pure rules (transitions, time window).
- `repositories`: `ParkingRequestRepository` type with an in-memory implementation, wired once in `lib/container.ts` so persistence is replaceable.
- `middleware`: maps typed errors to HTTP responses; unknown errors become a logged 500 with no internals leaked.
- `packages/shared`: types, error codes and the status transition table. The API enforces it and the app will use `getAllowedTransitions` to show only valid actions, so both sides share one rule set.

## Assumptions and trade-offs

- The in-memory store is seeded on start, resets on restart and is per instance.
- DELETE is allowed in any status.
- A PATCH to the current status returns 409.
- Spot reservation rules live in the API domain: approval reserves the spot for the request's window, `checked_out` and DELETE release it, and overlap uses half-open intervals (back-to-back slots are fine). `GET /parking-spots?from&until[&zone][&available]` computes availability for a window. The approval check is serialized per process, which is an in-memory limit; a real store needs an atomic or transactional check. On approval the reservation is saved before the request and removed again if saving the request fails.
- `createdAt` is an addition to the case-study data model; the list is newest first.
- `ParkingSpot` is an addition too: approving needs an existing spot that has no overlapping reservation.
- No duplicate-plate checks, and no overlap checks between requests of the same truck.
- CORS: `Host.CORS: "*"` in `apps/api/local.settings.json` (copied from the sample) lets Expo web call the API locally. It applies only to `func start`; configure CORS on the Function App in production.
- No auth, as specified.

## Missing and next steps

- Real persistence behind `ParkingRequestRepository` (e.g. Cosmos DB or Postgres), with optimistic concurrency on status changes.
- Persisted reservations and spot capacity rules; time-overlap checks beyond spots.
- Pagination and status filtering on the list endpoint.
- Optional AI assistant not built.
- Auth, deployment and CI.

## AI-assisted development

Claude Code agents wrote and reviewed much of the code. The author reviews and approves every change and can explain it.

## Conventions

- Lint/format per package: `npm run lint`, `npm run format:check` (each package has its own ESLint flat config and Prettier config).
- Mobile files are flat: one file per component (`components/`, `components/ui/`) and `modules/<screen>/containers/` holds plain files, never a folder per file.
- Mobile state lives in the container that uses it (no screen context providers). React Query hooks and query functions live in `apps/mobile/src/api/` (`queries.ts`, `queryFunctions.ts`, `api.ts`); responses are read as `unknown` and validated by guards.
- Mobile imports use the `@/` alias only (relative imports fail lint). The only mobile env var is `EXPO_PUBLIC_API_URL` (see `apps/mobile/.env.example`).
- Component props are `interface`; everything else is `type` (enforced by `@typescript-eslint/consistent-type-definitions`: `interface` for mobile `.tsx`, `type` elsewhere).
- API tests live next to the code (`src/**/*.test.ts`); the Functions entry glob is `dist/src/routes/*.js`.
