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
- Limits (constants in `@truck-parking/shared`): `driverName` 2-80 characters, letters, spaces and `. ' -` only; `licensePlate` 2-10 characters after trimming and upper-casing, letters, digits, spaces and hyphens; `note` at most 500 characters.
- Dates in the past are accepted: backfilling is legitimate. "Not in the past" is enforced by the app only.
- `requestedFrom` / `requestedUntil`: ISO 8601 strings; `requestedUntil` must be later than `requestedFrom`.
- `id` (`parking_<uuid>`), `status` (`pending`) and `createdAt` (ISO 8601, set on creation) are server-set; any client value is rejected.

## Status update

Body `{ "status": "...", "parkingSpotId"?: "..." }`.

- `parkingSpotId` is required when `status` is `approved` and must be the id of an existing spot (unknown id: 400). If the spot has a reservation overlapping the request's own window (`requestedFrom` to `requestedUntil`), the response is 409 `SPOT_UNAVAILABLE`. Approval creates the reservation; `checked_out` and DELETE release it.
- Allowed: `pending` to `approved` | `rejected`; `approved` to `checked_in`; `checked_in` to `checked_out`.
- `rejected` and `checked_out` are final.
- Rules are exported by shared as `getAllowedTransitions(status)` and `canTransition(from, to)`.

## Parking spots

`GET /parking-spots` returns `ParkingSpot[]` sorted by `label`: `{ id, label, zone, available }`.

| Query                   | Meaning                                                                                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `from`, `until`         | ISO 8601 window; both or neither, `until` later than `from`. `available` is computed for it. Without a window every spot is `available: true`. |
| `zone`                  | Only spots of that zone (exact, case-sensitive match); an unknown or differently cased zone returns 200 with an empty list.                    |
| `available=true\|false` | Only spots with that availability (for the given window).                                                                                      |

Invalid or incomplete parameters give 400. Spot lookups never return 404: an unknown spot id on approval is a 400.

Reservations use half-open intervals `[from, until)`: a reservation conflicts with a window iff `a < until && from < b`, so back-to-back slots (one ends at 12:00, the next starts at 12:00) do not conflict. Reservations are in memory, per process.

## Errors

Body: `{ "code": string, "message": string, "details"?: unknown }` (`ApiError`).

| HTTP | `code`               | When                                                                                                                                |
| ---- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 400  | `VALIDATION_ERROR`   | Malformed JSON, missing or invalid fields, `requestedUntil <= requestedFrom`, approve without `parkingSpotId`, unknown parking spot |
| 404  | `NOT_FOUND`          | Unknown request id                                                                                                                  |
| 405  | `METHOD_NOT_ALLOWED` | Unsupported method on a known route; the `Allow` header lists the supported ones                                                    |
| 409  | `SPOT_UNAVAILABLE`   | Approving a spot reserved for an overlapping time window                                                                            |
| 409  | `INVALID_TRANSITION` | Transition not allowed, including from a final state                                                                                |
| 500  | `INTERNAL_ERROR`     | Unexpected failure (no internals leaked)                                                                                            |

`message` is written for end users and can be shown as is; clients need not map `code`. For validation errors `message` is the first problem and `details` lists every problem as `{ path, message }`, one entry per field (`path` is the field name, `body` for object-level problems, one entry per unrecognised key). All validation problems use 400; 422 is not used.

| `code`               | Example `message`                                                                       |
| -------------------- | --------------------------------------------------------------------------------------- |
| `VALIDATION_ERROR`   | `Requested until must be later than requested from`                                     |
| `VALIDATION_ERROR`   | `Parking spot is required to approve a request`                                         |
| `VALIDATION_ERROR`   | `Parking spot can only be set when approving`                                           |
| `VALIDATION_ERROR`   | `Status must be one of: pending, approved, rejected, checked_in, checked_out`           |
| `VALIDATION_ERROR`   | `Request body is required`                                                              |
| `VALIDATION_ERROR`   | `Driver name must be at least 2 characters`                                             |
| `VALIDATION_ERROR`   | `Truck type must be one of: solo, semi, tanker`                                         |
| `VALIDATION_ERROR`   | `Parking spot not found`                                                                |
| `VALIDATION_ERROR`   | `Request body must be valid JSON`                                                       |
| `VALIDATION_ERROR`   | `Id, Status and Created at cannot be set`                                               |
| `VALIDATION_ERROR`   | `Requested from must be a valid date and time with timezone, e.g. 2026-12-01T10:00:00Z` |
| `NOT_FOUND`          | `Parking request not found`                                                             |
| `SPOT_UNAVAILABLE`   | `Spot A-03 is already reserved for part of this time window`                            |
| `INVALID_TRANSITION` | `Cannot change status from pending to checked in`                                       |
| `INVALID_TRANSITION` | `Request is already pending` (same status)                                              |
| `METHOD_NOT_ALLOWED` | `PUT is not allowed here. Use GET or DELETE.`                                           |
| `INVALID_TRANSITION` | `This request is closed (rejected) and can no longer change`                            |
| `INTERNAL_ERROR`     | `Something went wrong. Please try again.`                                               |

Unsupported methods on the four routes get a JSON 405. Unknown paths are answered by the Functions host with a plain 404 and no JSON body.
