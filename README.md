# Truck Parking Requests

Full-stack app for managing truck parking requests: an Azure Functions API (TypeScript), an Expo app (iOS and web) and a shared types package. Optional AI assistant with a local Ollama model.

## Layout

```
apps/api          Azure Functions (Node 22, v4 model), zod, Vitest
apps/mobile       Expo + expo-router, React Query, react-hook-form
apps/assistant    Optional AI assistant service (Ollama, MCP, RAG)
packages/shared   Types, error codes, status transition table
```

One npm-workspaces monorepo so the API and the app share a single contract.

## Run locally

Node 22 (`nvm use`) and npm 10+. No Azure account needed.

```
npm install
cp apps/api/local.settings.sample.json apps/api/local.settings.json   # Windows: copy
npm run dev:api        # http://localhost:7071/api
npm run dev:mobile     # Expo; press i for the iOS simulator
npm run dev:web        # http://localhost:8081
```

Other scripts: `npm test`, `npm run lint`, `npm run typecheck`, `npm run format:check`.

The app reads `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_ASSISTANT_URL` (see `apps/mobile/.env.example`).

## API

Base `http://localhost:7071/api`. Full contract: [apps/api/docs/api.md](apps/api/docs/api.md).

| Method | Route                   | Purpose                                          |
| ------ | ----------------------- | ------------------------------------------------ |
| GET    | `/requests`             | List, newest first                               |
| GET    | `/requests/{id}`        | Read one                                         |
| POST   | `/requests`             | Create (starts `pending`)                        |
| PATCH  | `/requests/{id}/status` | Change status; `parkingSpotId` needed on approve |
| DELETE | `/requests/{id}`        | Delete                                           |
| GET    | `/parking-spots`        | Spots; `?from&until[&zone][&available]`          |

Errors share one shape, `{ code, message, details? }`: 400 `VALIDATION_ERROR`, 404 `NOT_FOUND`, 409 `INVALID_TRANSITION` or `SPOT_UNAVAILABLE`, 500 `INTERNAL_ERROR`.

Transitions: `pending` to `approved` or `rejected`; `approved` to `checked_in`; `checked_in` to `checked_out`. `rejected` and `checked_out` are final.

## Architecture

- **API:** thin routes, zod validation at the edge, services for orchestration, a pure domain layer (transitions, time overlap) and repository interfaces with in-memory implementations, so the store is replaceable.
- **Transitions:** defined once in `packages/shared`. The API enforces them and the app uses them to show only valid actions.
- **Spots:** `ParkingSpot` is an addition. Availability is computed by the backend from strict time overlap, and approval reserves the spot. Status updates run through a mutex so a spot cannot be double-booked.
- **App:** `app/` routes, `modules/<screen>/` screens and containers, `components/` presentational pieces, `api/` fetch wrapper with React Query hooks. Server state is React Query; there is no global store. The backend `message` is shown as is. On web, list and detail sit side by side from 768px.

## AI assistant

`apps/assistant` is a separate service that answers operator questions and suggests status changes. Details: [apps/assistant/README.md](apps/assistant/README.md).

```
ollama pull gemma4:e2b && ollama pull nomic-embed-text
npm run assistant:index   # build the knowledge index
npm run dev:assistant     # http://127.0.0.1:8787 (start the API first)
```

- **Data access:** MCP tools over the REST API, read-only, plus RAG over `rag/data`.
- **Safety:** there is no write tool. A suggestion only comes from `propose_status_update`, which validates and never writes. The app applies it through the normal status mutation after the user presses Confirm.
- **Responses:** built by code from validated tool results. Bad model output gets one repair retry, then a 502. Without Ollama the service answers 503.
- **Tests:** run against a fake model provider.

## Assumptions and trade-offs

- In-memory store: seeded on start, resets on restart. The mutex is per process; a real store needs transactions.
- DELETE works in any status and releases the reservation. A PATCH to the current status returns 409.
- The detail screen also shows the optional `note`. This deviates from the case study's field list, on purpose.
- No duplicate-plate check. Input limits (driver name 2-80, license plate 2-10, note 500) live in shared and are enforced by both the API and the app. "Not in the past" is app-only so the API can backfill. Validation errors are 400 (no 422).
- The Android platform was not tested. The mobile app has no automated tests.

## Not done

Auth, persistence, deployment and CI, pagination on the list endpoint, mobile tests. See the assistant README for model notes.

## AI-assisted development

Built with Claude Code. Design, backend, frontend, review and the assistant were worked on by separate agents under my direction. I reviewed the code and decided the structure and rules. About 5 hours in total.
