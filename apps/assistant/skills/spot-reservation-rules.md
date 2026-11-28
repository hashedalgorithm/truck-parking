---
name: spot-reservation-rules
description: How parking spots are reserved and when they count as available.
---

- Approving a request reserves the chosen spot for the request's own window (requested from to requested until).
- Intervals are half-open: a slot ending at 12:00 and one starting at 12:00 do not conflict.
- A spot is available for a window if no reservation overlaps it. Checked-out and deleted requests free their spot.
- To find a free spot call `list_parking_spots` with the request's window (and zone if asked), then propose approving with that spot id.
