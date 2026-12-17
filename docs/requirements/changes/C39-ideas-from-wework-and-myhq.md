# C39. Ideas from WeWork and myHQ: deadlines, refunds and arrival (added 2026-12-17, v0.7)

> Cowos requirements change record · added 2026-12-17, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-17):** "Look into the WeWork and myHQ booking apps and take some inspiration from them if anything is required for our booking app, but it should be user friendly."

**Research summary.** We looked at the WeWork app, the WeWork India app, WeWork On Demand and myHQ, using their help pages, App Store notes and reviews. Many of their good ideas are already in the pack:
- a QR pass with a check-in window (FR-BA-037, FR-TA-083);
- company billing with GSTIN (FR-BA-023);
- support on every page (FR-BA-044).

The biggest complaints about them are customers turned away at the door, refunds people can't track, and no phone number in the app. Our pass, check-in code and support line already answer the first and the last. This change adds three small things that answer the rest.

**What the pack now says (built in the prototype 2026-12-17; [proposed] until the owner accepts it, OQ76):**

- **The cancellation deadline as a date and time (FR-BA-015, FR-BA-031 changed).**
  - The checkout summary shows "Free cancellation until Thu 18 Dec, 9:00 am" above the policy line. When that moment has passed, it shows "No free cancellation for this booking".
  - The booking detail repeats the deadline while the booking is upcoming, together with the reschedule rule.
  - The deadline is the start time less the hours of the policy's 100% tier. Day bookings count from 9:00, as in FR-BA-031.
  - Source: myHQ shows the cancellation window on the space page while booking; WeWork says "until midnight the day before".
- **Refund status on a cancelled booking (FR-BA-031 changed).**
  - A cancelled booking with a refund shows "Refund of ₹X started on <date>. It reaches the <UPI or card> account you paid from by <date> (5–7 working days)".
  - Once that date has passed, it shows "Refund completed". If the money hasn't arrived, the customer calls the tenant with the booking ref.
  - When building, the status comes from the Razorpay refund webhook and shows the refund's bank reference (UTR) once Razorpay has it [proposed].
  - Source: WeWork India added refund tracking in v1.8; myHQ gives a UTR.
- **On arrival: getting here, WiFi and house rules (new FR-TA-083a, FR-BA-037 changed).**
  - In Settings → On arrival, the tenant sets per location:
    - "Getting here and getting in" (up to 300 characters);
    - the WiFi name and password;
    - up to 5 house rules.
  - The pass shows "Getting here" before check-in.
  - Once the customer is checked in, the pass shows the WiFi (with Copy) and "Good to know" (the house rules). The door check-in result screen also shows the WiFi.
  - The pass link opens without sign-in and can be shared, so the WiFi password shows only to the signed-in customer who made the booking. The door result shows it because the customer has just proved they are at the door.
  - Source: Deskpass and Awfis show access details after check-in; WeWork customers ask the community desk.

**Proposed for the owner to decide (not built):**
1. **Built in the prototype as [C40](C40-day-pass-packs-and-meeting-room-guests.md).** **Day-pass packs:** 5 or 10 day passes at a lower price, with "3 of 10 left · expires 12 Jan" and one tap to use one at checkout, also for a teammate (WeWork bundles, myHQ credits). This brings regulars back. It is a new product and pricing decision for tenants. Effort M.
2. **Built in the prototype as [C40](C40-day-pass-packs-and-meeting-room-guests.md).** **Meeting-room guests:** "Add guests" on an upcoming room booking, a WhatsApp pass for each guest, and the host told when a guest checks in (WeWork). Effort M.
3. **Several days in one desk booking**, each day cancellable on its own, for people who come 2 or 3 days a week (WeWork India v1.9). Effort M.
4. **Reschedule after the free-cancellation time** to another date at the same price, so the customer keeps the value and the tenant keeps the revenue (WeWork India). This depends on OQ73.
5. **"Report a problem" and a rating after the visit**, private to the tenant: myHQ users complain about having no number to call, and the tenant hears about a problem before it becomes a public review. Effort S.

Not taken: city or map search, home-screen widgets and a marketplace of member services. They don't fit a single operator.

Affects: F06 (FR-BA-015, FR-BA-031, FR-BA-037), F07 (new FR-TA-083a), 13 (OQ76).
