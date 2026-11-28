# Truck Parking Requests

A small full-stack app for managing truck parking requests: an Azure Functions API (TypeScript), an Expo app (iOS, Android, web) and a shared types package. Operators list requests, open one, and move it through its status lifecycle, assigning a parking spot on approval.

## Features

- API: create, list, read, update status, delete; app: list, detail, status updates, spot selection.
- Validated status lifecycle; the app shows only the allowed actions and confirms final states.
- Spot availability computed per time window; approval reserves the spot.
- List with status filter, pull to refresh (Refresh button on wide web), loading, empty and error states; list and detail side by side on wide web.

## Layout

```
apps/api          Azure Functions (Node 22, v4 model), zod, Vitest
apps/mobile       Expo + expo-router, React Query (iOS, Android, web)
packages/shared   @truck-parking/shared: types, error codes, status transition table
```

One npm-workspaces monorepo so the API and the app share a single contract. Shared is compiled with `tsc` to `dist` (CommonJS) so the Functions runtime can load it; the app and API scripts build it first.

## Prerequisites and quick start

- Node.js 22 (`.nvmrc`, `nvm use`), npm 10+ (`engine-strict` in `.npmrc`).
- Azure Functions Core Tools v4 comes with `npm install` (large download). If it was interrupted and `func` is missing: `npm rebuild azure-functions-core-tools`, or install it manually.
- No Azure account or storage emulator needed.
- Mobile: Expo Go or a simulator (Xcode for iOS, Android Studio for Android).

```
npm install
cp apps/api/local.settings.sample.json apps/api/local.settings.json   # Windows: copy
npm run dev:api        # http://localhost:7071/api
npm run dev:mobile     # Expo dev server; press i for the iOS simulator
npm run dev:web        # web at http://localhost:8081
```

- `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_ASSISTANT_URL` (see `apps/mobile/.env.example`) are the only app settings; the app works without the assistant service. `localhost` works on the iOS simulator and web; Android emulator: `10.0.2.2`, device: LAN IP.
- `local.settings.json` sets `Host.CORS` to `*` so Expo web can call the API. This is local only; configure CORS on the Function App in production.
- Scripts (run from the root for all workspaces): `npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`.

## API

Base `http://localhost:7071/api`. Full contract and examples: [apps/api/docs/api.md](apps/api/docs/api.md).

| Method | Route                   | Purpose                                          | Success |
| ------ | ----------------------- | ------------------------------------------------ | ------- |
| GET    | `/requests`             | List, newest first                               | 200     |
| GET    | `/requests/{id}`        | Read one                                         | 200     |
| POST   | `/requests`             | Create (starts `pending`)                        | 201     |
| PATCH  | `/requests/{id}/status` | Change status; `parkingSpotId` needed on approve | 200     |
| DELETE | `/requests/{id}`        | Delete                                           | 204     |
| GET    | `/parking-spots`        | Spots; `?from&until[&zone][&available]`          | 200     |

Errors use one shape, `{ code, message, details? }`, with a user-ready `message`:

| Status | `code`               | Meaning                                                          |
| ------ | -------------------- | ---------------------------------------------------------------- |
| 400    | `VALIDATION_ERROR`   | Bad JSON, missing or invalid fields, unknown spot, until <= from |
| 404    | `NOT_FOUND`          | Unknown request id                                               |
| 409    | `INVALID_TRANSITION` | Transition not allowed, including from a final state             |
| 409    | `SPOT_UNAVAILABLE`   | Spot reserved for an overlapping time window                     |
| 500    | `INTERNAL_ERROR`     | Unexpected failure, nothing internal leaked                      |

Status transitions (defined once in `packages/shared`):

| From          | Allowed next           |
| ------------- | ---------------------- |
| `pending`     | `approved`, `rejected` |
| `approved`    | `checked_in`           |
| `checked_in`  | `checked_out`          |
| `rejected`    | none (final)           |
| `checked_out` | none (final)           |

## Architecture

**Backend** (`apps/api/src`):

```
routes -> withErrorHandling -> services -> domain (pure) + repositories
              schemas (zod) parse input at the route edge
```

- `routes`: thin handlers; read the body as `unknown`, parse with a schema, call a service, shape the response.
- `services`: orchestrate repositories and domain, throw typed errors. Status updates run through a promise-chain mutex, so approvals cannot double-book a spot.
- `domain`: pure rules: transitions, time window, half-open overlap `[from, until)`, spot availability.
- `repositories`: `ParkingRequestRepository`, `ParkingSpotRepository` and `SpotReservationRepository` as types with in-memory implementations, wired once in `lib/container.ts`, so persistence is replaceable.
- `middleware`: maps typed errors to status codes and messages; unknown errors become a logged 500.

**Frontend** (`apps/mobile/src`):

- `app/`: expo-router routes. On web a shell shows list and detail side by side from 768px; on native, stack navigation.
- `modules/<screen>/`: a screen plus, where needed, `containers/` (parts that own state or data), `hooks/`, `utils/`.
- `components/` and `components/ui/`: reusable presentational pieces.
- `api/`: fetch wrapper (timeout, backend `message` surfaced as is), response guards, React Query keys, query functions and hooks.
- State lives in the container that uses it; server state is React Query, no global store.

**Shared**: types, `API_ERROR_CODES` and the transition table with `getAllowedTransitions` / `canTransition`. The API enforces the table and the app uses it to show only valid actions.

**Conventions**: flat files; `@/` imports in the app; object types are `type`, except in mobile `.tsx` where they are `interface` (ESLint-enforced); no `any`, no type assertions except `as const` (tests may cast fakes).

## Decisions, assumptions and trade-offs

- Transition rules live in shared, so API and app cannot drift.
- Spot availability is strict time overlap computed by the backend; back-to-back slots do not conflict. `ParkingSpot` and `createdAt` are additions to the case-study data model.
- In-memory store: seeded on start, resets on restart and is per process. The mutex is per process too; a real store needs transactions.
- DELETE is allowed in any status and releases the reservation. A PATCH to the current status returns 409.
- No duplicate-plate check and no overlap check between requests of the same truck.
- Error messages are written by the backend and shown by the app as is; the app does not map codes.
- No offline mock in the app; it always talks to the API.
- Unknown routes get the Functions host's plain 404 without a JSON body.

## Missing and next steps

Instead of the AI assistant I prioritised correct validated status transitions, strict time-overlap spot reservations, and the two required screens on web and iOS.

- **AI assistant (optional extension) is not built.** Planned approach:
  - a deterministic query parser, or an LLM with structured output, turning questions into filters;
  - read-only tools over the requests API; a suggested status change is only a proposal and needs explicit user confirmation;
  - tests with mocked model responses and invalid-output cases.
- Not done: auth, persistence, deployment and CI, e2e tests, an accessibility audit, Android testing.
- Tests: `npm test` runs 126 API tests (11 files) and 3 shared tests. The mobile app has no automated tests.
- Production concerns: CORS on the Function App, observability, pagination and filtering on the list endpoint, persisted reservations with transactional approval.

## AI-assisted development

Built with Claude Code using several role-separated agents (design in FigCraft, backend, frontend, a read-only reviewer and a dev-server operator) coordinated by one lead session. All code was reviewed by the author before submission.
