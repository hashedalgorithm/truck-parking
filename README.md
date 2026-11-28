# Truck Parking Requests

A small full-stack app for managing truck parking requests: an Azure Functions API (TypeScript), an Expo app (iOS, Android, web) and a shared types package. Operators list requests, open one, and move it through its status lifecycle, assigning a parking spot on approval.

## Features

- API: create, list, read, update status, delete; app: list, detail, status updates, spot selection.
- Validated status lifecycle; the app shows only the allowed actions and confirms final states.
- Spot availability computed per time window; approval reserves the spot.
- Optional AI parking assistant (separate service): ask questions about requests and get status suggestions the operator confirms. Works out of the box with a built-in rules provider; uses a local Ollama model when available.
- List with status filter, pull to refresh (Refresh button on wide web), loading, empty and error states; list and detail side by side on wide web.

## Layout

```
apps/api          Azure Functions (Node 22, v4 model), zod, Vitest
apps/mobile       Expo + expo-router, React Query (iOS, Android, web)
apps/assistant    Optional AI assistant service (rules provider, Ollama, MCP, RAG), Vitest
packages/shared   @truck-parking/shared: types, error codes, status transition table
```

One npm-workspaces monorepo so the API and the app share a single contract. Shared is compiled with `tsc` to `dist` (CommonJS) so the Functions runtime can load it; the app and API scripts build it first.

## Prerequisites and quick start

- Node.js 22 (`.nvmrc`, `nvm use`), npm 10+ (`engine-strict` in `.npmrc`).
- Azure Functions Core Tools v4 comes with `npm install` (large download). If it was interrupted and `func` is missing: `npm rebuild azure-functions-core-tools`, or install it manually.
- No Azure account or storage emulator needed.
- Assistant: Node 22.9+. [Ollama](https://ollama.com) is optional; without it the rules provider answers.
- Mobile: Expo Go or a simulator (Xcode for iOS, Android Studio for Android).

```
npm install
cp apps/api/local.settings.sample.json apps/api/local.settings.json   # Windows: copy
npm run dev:api        # http://localhost:7071/api
npm run dev:mobile     # Expo dev server; press i for the iOS simulator
npm run dev:web        # web at http://localhost:8081
```

Optional assistant (details in [apps/assistant/README.md](apps/assistant/README.md)); start the API first:

```
npm run dev:assistant     # http://127.0.0.1:8787; the app reads EXPO_PUBLIC_ASSISTANT_URL
# optional, for a real model:
ollama pull llama3.1:8b && ollama pull nomic-embed-text
npm run assistant:index   # build the knowledge index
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
- The detail screen shows the optional `note`, a deliberate deviation from the case study's field list, which leaves it out.
- Android is untested. The native date/time field uses `@react-native-community/datetimepicker` and is iOS-first; web uses `datetime-local`.
- Unknown routes get the Functions host's plain 404 without a JSON body.

## AI assistant

`apps/assistant` is a separate service ([README](apps/assistant/README.md)). The app sends the chat to `POST /chat` and the service runs an agent loop with either the built-in rules provider or a local Ollama model (`ASSISTANT_PROVIDER=auto|ollama|rules`, default `auto`: Ollama when reachable with the model pulled, otherwise rules):

- It reads data through MCP tools over our REST API (list and get requests, spots, tonight, unusually long stays), plus RAG search over `rag/data` and markdown skills. Both providers sit behind an `LlmProvider` type and run through the same tools and response builder.
- There is no write tool. `propose_status_update` only validates a change with the shared transition rules and returns a proposal. The app applies it through the existing status mutation after the user presses Confirm.
- Responses are built by code: requests come from validated tool results and a suggestion is dropped unless it came from `propose_status_update` and is still valid.
- The rules provider is deterministic and needs no model: it answers pending, approved tankers, tonight, unusually long (24 h or more, or over twice the median), driver or plate lookups and rule questions ("tonight" uses the assistant server's local timezone), and turns `approve|reject|check in|check out <name, plate or id>` into proposals. Unknown questions get example prompts.
- In `auto` mode a missing Ollama falls back to rules (`fallback: true`). With `ASSISTANT_PROVIDER=ollama` a missing model returns 503 with a readable message; unusable model output (after one repair retry) returns 502. `GET /health` reports the active provider, Ollama, the model and API reachability.

**Verified:** the rules provider path end to end against the running API (the four example questions and suggestions through `POST /chat`, CORS preflight from `http://localhost:8081` with curl) and 112 assistant tests with a mocked API.

**Not verified:** the Ollama path has never run against a real model: real tool-calling and JSON quality, the embedding and index build, and latency. The full browser integration of the app with the service is not verified either.

## Missing and next steps

- Not done: auth, persistence, deployment and CI, e2e tests, an accessibility audit, Android testing, and running the assistant against a real Ollama model.
- Tests: `npm test` runs 126 API tests (11 files), 112 assistant tests (13 files) and 3 shared tests. The mobile app has no automated tests.
- Production concerns: CORS on the Function App, observability, pagination and filtering on the list endpoint, persisted reservations with transactional approval, a hosted LLM or inference setup for the assistant beyond the rules fallback.

## AI-assisted development

Built with Claude Code using several role-separated agents (design in FigCraft, backend, frontend, a read-only reviewer and a dev-server operator) coordinated by one lead session. All code was reviewed by the author before submission. The assistant feature itself uses a deterministic rules provider by default and a local LLM (Ollama) when available.
