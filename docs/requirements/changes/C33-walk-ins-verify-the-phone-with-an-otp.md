# C33. Walk-ins verify their phone with an OTP (added 2026-12-17, v0.7)

> Cowos requirements change record · added 2026-12-17, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-17):** while reviewing the Tenant Admin prototype, the owner asked whether walk-ins should also give the check-in code, then said: "I think for walkin bookings OTP verification is the good option". Asked to "build OTP for walk-ins".

**Why an OTP and not the check-in code:** the check-in code proves that the person who arrives is the person who booked. A walk-in books and pays face to face, so a code handed over seconds earlier proves nothing. What a walk-in lacks is a proven phone number. The pass, the invoice, the "booking ending" alerts (FR-TA-084) and any later refund message go to that number. Without proof, a typo or a made-up number loses the customer, and a staff member could record a cash walk-in under an invented name.

**What the pack now says (decided 2026-12-17 by the owner; the details marked [proposed] are open in OQ70 and OQ71):**
- **Walk-ins prove their phone with a 6-digit OTP (new FR-TA-091a).**
  - In Today → "Add a walk-in", staff enter the phone number first. A new number gets a 6-digit OTP on WhatsApp, and staff can choose "Send by SMS instead".
  - Staff type in the OTP the customer reads out. The booking is then made and checked in, in one step as before (FR-TA-091).
  - The OTP works for 10 minutes and allows 3 wrong tries; after that staff send a new one [proposed].
  - A verified OTP marks the customer's phone as verified, with the date (09 Customer.phone_verified_at).
- **A returning customer with a verified phone skips the OTP.** A phone counts as verified when it was proven by an OTP at the desk, or when the customer has signed in to the booking app, which already signs in by OTP (FR-BA-001). Staff see "returning customer, phone verified" and book straight away.
- **No OTP: a Manager or the Owner can go on, with a reason.**
  - If the message doesn't arrive or the customer has no phone with them, only a Manager or the Owner can book without the OTP.
  - They choose a reason: no signal, no phone with them, or a known regular whose ID was checked.
  - The reason is saved in the booking history and the audit log (FR-TA-178), and the phone stays unverified, so the next visit asks for the OTP again.
  - Front desk staff are told to ask a manager. This matches the check-in override of FR-TA-096a.
- **Walk-ins don't give the check-in code.** A walk-in is checked in when it is booked. Every other booking, including one staff make at the desk for a later time (FR-TA-092), is checked in with the code or the pass QR (FR-TA-096a).
- **Each OTP is a message.** It counts toward the tenant's monthly message allowance per channel on the Fixed plan and is billed as an invoice line beyond it (D27), or metered on the Usage plan (D1). Skipping returning verified customers keeps the count low.

**Open questions:**
- **OQ70:** should a new customer created in "Book for a customer" (FR-TA-092, US-8.11) also verify the phone by OTP?
- **OQ71:** is the OTP limit 3 wrong tries and 3 sends per number in 10 minutes, and is the OTP message free of the tenant's allowance because it protects the tenant?

**Built in the prototype (2026-12-17):** Tenant Admin → Home → "Add a walk-in": phone first, OTP on WhatsApp or SMS (shown under "Prototype" on screen), 3 tries, returning verified customers skip it, and the manager override with a reason in the audit log.

Affects: F07 (FR-TA-091a new, US-8.16 new, Draft), F06 (FR-BA-001 sign-in counts as verified), F11 notifications (an OTP message template on WhatsApp and SMS, DLT), F12 audit (FR-TA-178), F13 message allowance (D27), 09 data model (Customer.phone_verified_at), 13 (OQ70, OQ71), BACKLOG (US-8.16).
