# Status rules

A parking request moves through five statuses: pending, approved, rejected, checked_in and checked_out.

## Allowed transitions

| From        | Allowed next       |
| ----------- | ------------------ |
| pending     | approved, rejected |
| approved    | checked_in         |
| checked_in  | checked_out        |
| rejected    | none (final)       |
| checked_out | none (final)       |

## Details

- Approving needs a parking spot that exists and is free for the request's window.
- Changing a request to its current status is an error.
- A closed request (rejected or checked out) can no longer change. It can still be deleted.
