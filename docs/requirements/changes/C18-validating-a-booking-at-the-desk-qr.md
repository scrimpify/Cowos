# C18. Validating a booking at the desk: QR or code, inside a check-in window (added 2026-11-11, v0.5)

> Cowos requirements change record · added 2026-11-11, v0.5 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-11-11):** the customer has a QR and an OTP in the booking app, and the tenant validates it in the Tenant Admin. The customer can validate only 5 or 10 minutes before the booking time; the time is configurable in the Tenant Admin.

**What the pack now says:** QR check-in was already in the pack (FR-TA-096, FR-BA-037). New in v0.5:
- **A 6-digit check-in code** on the pass, typed by staff when scanning isn't possible (FR-BA-046, FR-TA-096a).
- **A check-in window** the tenant sets per location: check-in opens N minutes before the start (default 10). Earlier attempts are refused with the time it opens (FR-TA-083).
- **A manual override** for an Owner or Manager, with a reason, for customers who arrive early (FR-TA-096a).

Affects: 04 SRS (FR-TA-083, FR-TA-096a, FR-BA-046), 05 stories (US-8.7), 09 data model, 13 (R36, OQ47).
