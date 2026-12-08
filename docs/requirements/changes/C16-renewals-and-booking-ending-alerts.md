# C16. Renewals and "booking ending" alerts (added 2026-11-11, v0.5)

> Cowos requirements change record · added 2026-11-11, v0.5 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-11-11):** add renewal, cancellation and reschedule to the booking app. A customer who booked a cabin for a month should be told the booking is ending on a date and asked to renew, and the same for hourly and daily bookings.

**What the pack now says:** cancellation and reschedule were already in the pack at launch (FR-BA-031, FR-BA-032, FR-TA-080, FR-TA-094, FR-TA-095) and are unchanged. New in v0.5:
- **Ending alerts** for every duration, on timings the tenant can change (defaults: monthly 7 and 2 days before the end, weekly 2 days, daily 3 hours, hourly 15 minutes) (FR-BA-039, FR-TA-084).
- **Renew or extend** from the alert or the booking detail: the same seat or unit when it is free, at the current price, paid through the normal checkout (FR-BA-038). For weekly and monthly bookings the seat or unit is held for the current customer until a deadline the tenant sets, default 2 days before the end (decided in CEO review 4). Staff can do the same for a customer (FR-TA-095a).

Not the same as memberships (Phase 2, FR-TA-151 to FR-TA-154), which bill a plan automatically each cycle. A renewal here is a new booking the customer chooses to make.

Affects: 04 SRS (FR-BA-038, FR-BA-039, FR-TA-084, FR-TA-095a), 05 stories (US-8.5, US-8.6), 09 data model, 13 (OQ46).
