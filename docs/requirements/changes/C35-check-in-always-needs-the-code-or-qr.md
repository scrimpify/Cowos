# C35. Check-in always needs the code or the QR (added 2026-12-17, v0.7)

> Cowos requirements change record · added 2026-12-17, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-17):** reviewing the Tenant Admin bookings tab, the owner said: "For Direct walking there is direct checkin showing but For online booking from booking I think we need to ask checin code."

**Why:** with a plain "Check in" button, anyone at the desk could be checked in against someone else's booking, and the code that FR-BA-046 puts on every pass would never be asked for. The code proves that the person who arrives is the person who booked.

**What the pack now says (decided 2026-12-17 by the owner; built in the prototype the same day):**
- **No check-in by tapping (FR-TA-096, changed).** Staff check a booking in only by scanning the pass QR or typing the customer's 6-digit check-in code (FR-TA-096a). The plain "tap to check in" of FR-TA-096 is removed. The Check in button on Today, the bookings list and the booking detail opens the code screen.
- **A wrong code says why.** If the code belongs to another of today's bookings, staff are told whose it is, so they can open the right booking. Otherwise they are asked to have the customer read it again from WhatsApp or the app.
- **When the customer can't show the code (FR-TA-096a, changed).**
  - "They can't show the code" lets an Owner or Manager check the customer in without it, choosing a reason: phone dead or lost, didn't get the WhatsApp message, or a known regular whose ID was checked.
  - The reason and the staff member's name go in the booking history and the audit log (FR-TA-178).
  - Front desk staff can't do this; they are told to ask a manager, or to have the customer open the booking app, where the pass and code are under My bookings.
  - This is the same audited override FR-TA-096a already gives for checking in outside the window.
- **Walk-ins are the exception.** A walk-in booked at the desk is checked in when it is booked, after its phone OTP (C33, FR-TA-091a). A booking staff make for a later time (FR-TA-092) needs the code like any other.
- **Self check-in at the door is unchanged** (C28, FR-BA-048): the customer's own scan of the door poster counts as proof.

Affects: F07 (FR-TA-096 and FR-TA-096a changed; US-8.2 amended), F12 audit (FR-TA-178).
