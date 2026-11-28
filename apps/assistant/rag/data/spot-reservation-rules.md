# Spot reservation rules

## Reservations

Approving a request reserves the spot for the request's window, from requested from until requested until. Checking out or deleting the request releases the reservation.

## Overlap

Windows are half-open [from, until). A reservation conflicts with a window when it starts before the window ends and the window starts before the reservation ends. A slot ending at 12:00 and another starting at 12:00 do not conflict.

## Availability

A spot is available for a window when no reservation overlaps it. Spots can be listed per zone and per window. Without a window every spot counts as available.
