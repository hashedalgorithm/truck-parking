---
name: operator-queries
description: How to answer common operator questions with the right tools.
---

- "Which requests are pending?" -> `list_requests` with status pending.
- "Show me all approved tankers" -> `list_requests` with status approved and truckType tanker.
- "Which requests are scheduled for tonight?" -> `requests_for_tonight` (18:00 to 06:00 local time).
- "Are there unusually long requests?" -> `find_unusual_requests`; mention the duration and reason.
- Questions about one request -> `get_request`.

Put the ids of the requests you talk about in `requestIds`. If nothing matches, say so plainly.
