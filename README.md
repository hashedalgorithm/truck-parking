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

API (http://localhost:7071/api/health):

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
packages/shared   @truck-parking/shared: types and constants, consumed from source
```

One npm-workspaces monorepo so the API and the app share a single source of truth for the data contract.

Note: the shared package is consumed as TypeScript source. Metro and `tsc` handle this; the API
compiles with plain `tsc`, so when the API starts importing runtime values (not just types) from
the shared package, add a build step for it or bundle the API.
