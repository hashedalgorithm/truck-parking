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

Types come from `@truck-parking/shared`. There is no general edit endpoint.

`GET /requests` is ordered by `requestedFrom` ascending.

## Create

- Required: `driverName`, `licensePlate`, `truckType` (`solo` | `semi` | `tanker`), `requestedFrom`, `requestedUntil`.
- Optional: `note`; an empty note is accepted and stored as an empty string.
- `requestedFrom` / `requestedUntil`: ISO 8601 strings; `requestedUntil` must be later than `requestedFrom`.
- `id` (`parking_<uuid>`) and `status` (`pending`) are server-set; any client value is rejected.

## Status update

Body `{ "status": "...", "parkingSpotId"?: "..." }`.

- `parkingSpotId` is required when `status` is `approved`.
- Allowed: `pending` to `approved` | `rejected`; `approved` to `checked_in`; `checked_in` to `checked_out`.
- `rejected` and `checked_out` are final.
- Rules are exported by shared as `getAllowedTransitions(status)` and `canTransition(from, to)`.

## Errors

Body: `{ "code": string, "message": string, "details"?: unknown }` (`ApiError`).

| HTTP | `code`               | When                                                                                                          |
| ---- | -------------------- | ------------------------------------------------------------------------------------------------------------- |
| 400  | `VALIDATION_ERROR`   | Malformed JSON, missing or invalid fields, `requestedUntil <= requestedFrom`, approve without `parkingSpotId` |
| 404  | `NOT_FOUND`          | Unknown request id                                                                                            |
| 409  | `INVALID_TRANSITION` | Transition not allowed, including from a final state                                                          |
| 500  | `INTERNAL_ERROR`     | Unexpected failure (no internals leaked)                                                                      |

`details` on validation errors is a list of `{ path, message }`.
