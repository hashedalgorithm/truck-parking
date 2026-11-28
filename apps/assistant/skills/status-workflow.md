---
name: status-workflow
description: Status lifecycle and which changes are allowed.
---

Statuses: pending, approved, rejected, checked_in, checked_out.

- pending -> approved or rejected
- approved -> checked_in
- checked_in -> checked_out
- rejected and checked_out are final: nothing can change them.

Approving needs a parking spot. Never propose a change that is not in this list; `propose_status_update` validates it and reports the problem if it is invalid.
