# C34. Desks and a cabin or room in one booking (added 2026-12-17, v0.7)

> Cowos requirements change record · added 2026-12-17, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-17):** testing the booking app prototype, the owner reported: "Not able book open seats and cabins at a time in the booking app". A team that wants two open desks and a cabin, or desks and a meeting room for the same day, had to book and pay twice.

**What the pack now says (decided 2026-12-17 by the owner; built in the prototype the same day; details marked [proposed] are open in OQ72):**
- **One checkout for desks plus cabins and rooms (FR-BA-014, changed).**
  - On the seat map (FR-BA-013), cabin and meeting-room blocks can be tapped and added to the same booking as the desks.
  - A picked block shows "Added", and the bottom bar reads, for example, "Next with 2 seats + Cabin 1".
  - Desks, cabins and rooms are different kinds of space, and each can be booked on its own. A cabin or room picked on the map without any desk becomes a booking for that cabin or room, with its own price and its own booking mode (Request to book or Instant). Amended 2026-12-17: the first version required at least one desk, which the owner rejected.
- **Only what is sold for the same length can be added.**
  - A cabin or room can be added only when its product is public, not "Enquire only", and has a price for the length being booked (hour, day, week or month).
  - A block that isn't sold for that length warns, for example "Cabin 1 is booked by the week or the month", and isn't added.
  - A block that is taken for those dates is shown as taken and can't be picked.
- **Each part is its own booking, sharing one checkout (09 Booking.checkout_id, new).**
  - Every desk, cabin and room becomes its own booking with its own price and seat or unit, so cancelling, moving or checking in one part doesn't touch the others.
  - All of them share one checkout: one hold (FR-BA-017), one payment and one confirmation listing everything booked.
  - Before the hold, each cabin or room is checked again; if one was just booked, the customer is told which one and returns to the map, and nothing is charged.
- **The price lists each part (FR-BA-015, changed).** Checkout shows the desks line and one line per cabin or room, each with its own price for the length. A promo code applies to the desks only [proposed, OQ72].
- **If any part needs approval, the whole booking is a request (FR-BA-020, FR-TA-093, changed).**
  - When a cabin's product is Request to book, the customer sees a banner and the button reads "Send request · ₹…".
  - All parts become Requested together and the tenant gets one request listing everything.
  - Approving it approves every part at once and sends one payment link (status Awaiting payment).
- **Staff see what was booked together.** Recording a desk payment (FR-TA-134) takes the whole checkout at once and makes one invoice.

**Open question:**
- **OQ72:** should a promo code also discount the cabins and rooms added to a desk booking, or only the desks? The prototype discounts the desks only.

**Built in the prototype (2026-12-17):** booking app seat map, checkout and confirmation; Tenant Admin approval and Record payment.

Affects: F06 (FR-BA-014, FR-BA-015, FR-BA-020 changed; US-6.10 new, Draft), F07 (FR-TA-093 changed), F09 (FR-TA-134 changed), 09 data model (Booking.checkout_id), 13 (OQ72), BACKLOG (US-6.10).
