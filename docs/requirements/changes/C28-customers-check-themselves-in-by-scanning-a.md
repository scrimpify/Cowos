# C28. Customers check themselves in by scanning a QR at the door (added 2026-12-08, v0.7)

> Cowos requirements change record · added 2026-12-08, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-08):** add self check-in: the customer scans a QR at the door.

**What the pack now says:**
- **Off by default, per location.** The Owner turns on self check-in in the location's check-in rules (FR-TA-083) and chooses the kind of door QR (decided 2026-12-08: the tenant chooses per location):
  - **Printed poster** (the default). Tenant Admin makes a printable poster with the tenant's logo, the location name, "Scan to check in" and a QR (FR-TA-096b). The QR never changes until the Owner makes a new one, which stops the old posters working. A photo of it works from anywhere, so this proves less: each such check-in is marked "Self (poster)".
  - **Door screen.** "Open door screen" in Tenant Admin turns a tablet or TV at the entrance into a page that shows a QR that changes every 30 seconds; each code is accepted for 60 seconds [proposed], so a photo stops working within a minute. The device is linked once by an Owner or Manager and shows no customer data. Each such check-in is marked "Self (door screen)". If the screen loses its connection it shows "Ask at the desk to check in".
- **Two ways in for the customer (FR-BA-048).**
  1. From the desk pass: "Check in at the door" opens the phone camera inside the pass and scans the door QR. No sign-in is needed, because the pass link already identifies the booking.
  2. With the phone's own camera: the door QR opens the booking app's check-in page for that location. A signed-in customer sees today's bookings there; anyone else signs in with the usual OTP or opens their pass.
- **The same checks as at the desk (FR-TA-096a).** The door QR's tenant and location must match the booking, which must be confirmed, not cancelled and not already checked in, and the time must be inside the check-in window. The result fills the screen: green with the seat or room and time, or red with the reason ("Check-in opens at 9:50"). Customers can't override the window; they are told to ask at the desk.
- **Several bookings at once.** If the customer has more than one booking at that location inside the window (a desk and a meeting room), they choose which to check in, or "Check in all" [proposed].
- **Staff stay in control.** Today view shows each self check-in with its method and time. An Owner or Manager can undo a self check-in with a reason, which is audited [proposed]. The no-show rule doesn't change (FR-TA-096).
- **Safe to put on a wall.** The door QR holds no personal data and opens only the check-in page for that location. A replaced poster, an expired screen code or another tenant's code is refused. Attempts are limited to 10 per pass or customer in 10 minutes [proposed].

Affects: 04 SRS (FR-TA-083, FR-TA-096, FR-TA-096b, FR-BA-037, FR-BA-048), 05 stories (US-8.14, US-8.15), 06 Flow 8, 09 data model (CheckInPoint, CheckIn), 10 API, 12, 13 (R43, OQ61), 14 §4c, design doc "Revision 4" (RV4-6).
