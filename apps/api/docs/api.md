# API contract

Base URL `http://localhost:7071/api`. JSON in, JSON out. No auth.

## Endpoints

| Method | Route                   | Body                        | Success                      |
| ------ | ----------------------- | --------------------------- | ---------------------------- |
| GET    | `/requests`             | -                           | 200 `ParkingRequest[]`       |
| GET    | `/requests/{id}`        | -                           | 200 `ParkingRequest`         |
| POST   | `/requests`             | `CreateParkingRequestInput` | 201 `ParkingRequest`         |
| PATCH  | `/requests/{id}/status` | `UpdateStatusInput`         | 200 updated `ParkingRequest` |
| DELETE | `/requests/{id}`        | -                           | 204 no body                  |
| GET    | `/parking-spots`        | -                           | 200 `ParkingSpot[]`          |

Types come from `@truck-parking/shared`. There is no general edit endpoint.

`GET /requests` is ordered by `createdAt` descending (newest first).

## Create

- Required: `driverName`, `licensePlate`, `truckType` (`solo` | `semi` | `tanker`), `requestedFrom`, `requestedUntil`.
- Optional: `note`; an empty note is accepted and stored as an empty string.
- `requestedFrom` / `requestedUntil`: ISO 8601 strings; `requestedUntil` must be later than `requestedFrom`.
- `id` (`parking_<uuid>`), `status` (`pending`) and `createdAt` (ISO 8601, set on creation) are server-set; any client value is rejected.

## Status update

Body `{ "status": "...", "parkingSpotId"?: "..." }`.

- `parkingSpotId` is required when `status` is `approved` and must be the id of an existing spot (unknown id: 400). A spot held by an `approved` or `checked_in` request is rejected with 409 `SPOT_UNAVAILABLE`.
- Allowed: `pending` to `approved` | `rejected`; `approved` to `checked_in`; `checked_in` to `checked_out`.
- `rejected` and `checked_out` are final.
- Rules are exported by shared as `getAllowedTransitions(status)` and `canTransition(from, to)`.

## Parking spots

`GET /parking-spots` returns `ParkingSpot[]` sorted by `label`: `{ id, label, zone, available }`. `available` is false while the spot is assigned to an `approved` or `checked_in` request. Optional filter `?available=true|false`; other values give 400. Spot lookups never return 404: an unknown spot id on approval is a 400.

## Errors

Body: `{ "code": string, "message": string, "details"?: unknown }` (`ApiError`).

| HTTP | `code`               | When                                                                                                                                |
| ---- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 400  | `VALIDATION_ERROR`   | Malformed JSON, missing or invalid fields, `requestedUntil <= requestedFrom`, approve without `parkingSpotId`, unknown parking spot |
| 404  | `NOT_FOUND`          | Unknown request id                                                                                                                  |
| 409  | `SPOT_UNAVAILABLE`   | Approving with a spot held by an approved or checked-in request                                                                     |
| 409  | `INVALID_TRANSITION` | Transition not allowed, including from a final state                                                                                |
| 500  | `INTERNAL_ERROR`     | Unexpected failure (no internals leaked)                                                                                            |

`details` on validation errors is a list of `{ path, message }`.
