# Truck Parking Requests

Monorepo for a truck parking request manager: Azure Functions API, Expo mobile app, shared types.

## Prerequisites

- Node.js 22 (`.nvmrc`; `nvm use`), npm 10+
- Azure Functions Core Tools v4 is installed as a devDependency of `apps/api` (downloaded on `npm install`).
  If the ~600MB download is interrupted, `func` will be missing; run `npm rebuild azure-functions-core-tools` to retry, or install it manually: https://learn.microsoft.com/azure/azure-functions/functions-run-local
- Mobile native: Expo Go on a device, or Xcode / Android Studio for simulators
- No Azure account or storage emulator needed for the health endpoint (`AzureWebJobsStorage` is empty).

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

Other: `npm test`, `npm run typecheck`, `npm run format`.

## Layout

```
apps/api          Azure Functions (Node, TypeScript, v4 model), Vitest
apps/mobile       Expo + expo-router app (web + native)
packages/shared   @truck-parking/shared: types and constants, built to `dist`
```

One npm-workspaces monorepo so the API and the app share a single source of truth for the data contract.

Note: `@truck-parking/shared` is compiled with `tsc` to `dist` (CommonJS) so the Functions runtime can load it.
The api and mobile scripts build it first automatically; `npm run build` builds everything.

## API architecture

Layered, dependencies point inward:

```
routes -> middleware (withErrorHandling) -> services -> domain + repositories
               schemas (zod) validate input at the route edge
```

- `domain`: pure rules (transitions, request creation); the transition table itself lives in shared so the app reuses it.
- `repositories`: `ParkingRequestRepository` type plus in-memory implementation; wired once in `lib/container.ts`.
- `errors`: typed domain errors, mapped to `{ code, message, details? }` responses by the middleware.
- Data is in memory and seeded on start; it resets when the host restarts.

## Conventions

- Lint/format per package: `npm run lint`, `npm run format:check` (each package has its own ESLint flat config and Prettier config).
- Use `type` aliases, not `interface` (enforced by `@typescript-eslint/consistent-type-definitions` in every package's ESLint config).
- API tests live next to the code (`src/**/*.test.ts`); the Functions entry glob is `dist/src/routes/*.js`.
