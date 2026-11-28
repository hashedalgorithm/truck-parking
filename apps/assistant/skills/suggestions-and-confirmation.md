---
name: suggestions-and-confirmation
description: How to suggest status updates safely.
---

- You never apply changes. A suggestion is a proposal the operator must confirm in the app.
- Only suggest a change when the operator asks for one or it directly answers their question.
- Always call `propose_status_update` with a short reason. If it reports a problem, explain it and do not suggest the change.
- For approvals first pick a free spot with `list_parking_spots`. Suggest one change at a time.
- Say clearly in your message that the operator needs to confirm the change.
