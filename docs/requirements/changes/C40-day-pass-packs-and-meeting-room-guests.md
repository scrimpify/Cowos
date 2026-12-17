# C40. Day-pass packs and meeting-room guests (added 2026-12-17, v0.7)

> Cowos requirements change record · added 2026-12-17, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-17):** "Build the day-pass packs and meeting-room guests." These were proposals 1 and 2 of [C39](C39-ideas-from-wework-and-myhq.md). WeWork sells day-pass bundles and lets a room booker add guests; myHQ sells credits. Both are built in the prototype (`prototypes/booking-app/`, `prototypes/tenant-admin/`, `prototypes/shared/src/packs.ts`).

**What the pack now says (built in the prototype 2026-12-17; [proposed] until the owner accepts it and confirms launch scope, OQ77):**

### Day-pass packs (FR-TA-155 changed from Could, Phase 3, to Must, launch [proposed]; new FR-BA-053; FR-BA-015 changed)

- **The tenant sets up packs** in Tenant Admin → Workspaces → Day-pass packs (FR-TA-155):
  - a name customers see, the day workspace the passes are for, 2 to 50 passes, a price including GST, and the number of days to use them in (at least 7);
  - the form shows the price per pass and the saving against a single day pass;
  - a pack can be taken off sale with a switch, and deleted until one is sold;
  - a price change applies to new packs only;
  - below the packs, every pack customers have, with passes left and the last day to use them.
- **The customer buys a pack** in the booking app (FR-BA-053):
  - from Payments → Day passes, or from a "Coming in often?" card on Home;
  - each pack shows its price, the price per day against a single day pass, "Save n%" and the days to use it in;
  - one payment through Razorpay, with one GST invoice for the pack, listed under Payments → Payment history;
  - packs are not refundable once bought.
- **The customer uses a pass at checkout** (FR-BA-015):
  - "How to pay" offers "Use 1 day pass (7 left · use by 12 Jan)" or "Pay ₹472". The pass is chosen first when the customer has one.
  - One pass covers one desk for one day. A booking for 3 desks uses 3 passes.
  - The pack ending first is used first.
  - With a pass, the booking is confirmed straight away with nothing to pay and no invoice; the pack's invoice covers it. The discount code and bill-to fields are hidden.
  - Passes don't cover extras, add-ons, cabins or rooms booked together, or renewals. The app says so when one of these stops a pass being used.
- **Balance shown where it is needed:**
  - Home shows "Your day passes · 7 of 10 left · use by 12 Jan".
  - "A desk for today" reads "1 day pass (7 left)" instead of the price.
  - The confirmation and the booking detail show "Paid with 1 day pass".
- **Cancelling:** before the free-cancellation time (C39), the pass goes back to the pack. After it, the pass stays used. No money moves either way.
- **In Tenant Admin:** a booking paid with a pass shows "Day pass" instead of a price in the booking lists, and "day pass from a pack" on the arrivals list.

### Meeting-room guests (new FR-BA-054, new FR-TA-096c)

- **The booker adds guests** on an upcoming or current meeting-room booking (FR-BA-054):
  - "Add a guest" asks for name and Indian mobile number; the same number can't be added twice;
  - the room's capacity from the seat map limits the list, with the booker counted. At capacity the button reads "The room is full";
  - each guest gets their own pass on WhatsApp (simulated in the prototype; the booker can also copy the link);
  - a guest who hasn't arrived can be removed, and their pass stops working.
- **The guest's pass** (`/pass/<ref>?guest=<id>`) shows the guest's name, "Guest of <booker>", the room, the time and a QR.
  - It has no 6-digit code, because that would check in the booker.
  - It uses the booking's check-in window and checks in only the guest, at the door (FR-BA-048) or at the desk.
  - It never shows the WiFi password (C39).
- **Front desk** (FR-TA-096c): Arrivals lists each guest under the booking, with "Expected" or "Arrived 10:05" and a "Check in" button.
  - A booking whose booker has checked in stays under "Still to come" while a guest hasn't arrived.
- **The booker hears when a guest arrives**, on WhatsApp ("Rahul Menon arrived at 10:05 for Boardroom"). In the booking app, Home shows the same line and the booking lists each guest as arrived.

**Not built yet:**
- using a pass for a teammate (WeWork allows it);
- gift packs;
- guests for desk bookings (WeWork doesn't allow these either);
- a guest's own WiFi, which the owner may want for meeting rooms.

Affects: F06 (FR-BA-015; new FR-BA-053, FR-BA-054), F07 (new FR-TA-096c), F10 (FR-TA-155), 09 data model (pass packs, pack purchases, guests), 13 (OQ77), 14 build plan (the extra scope if accepted).
