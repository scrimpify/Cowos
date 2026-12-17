# C38. A shorter booking path, like cinema and coworking apps (added 2026-12-17, v0.7) [withdrawn]

> **Withdrawn 2026-12-17 at the owner's request** ("Remove the changes as per discussion on bookmyshow or cinema booking apps"). None of it is in the pack and the prototype is back to C36: separate "Check details" and "Pay" steps with the payment method on the Pay screen, space cards opening the product page, extras ticked on the product page, amenities on Home, the four-state seat legend. The tab bar became Home, Bookings, Payments, Profile under [C41](C41-a-payments-tab-and-the-tenants-own-razorpay-account.md). Kept below for history only.

> Cowos requirements change record · added 2026-12-17, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-17):** "Check other booking apps like BookMyShow, District app and other cowork booking apps. Design our booking app more user friendly so accordingly simplify." The prototype (`prototypes/booking-app/`) was compared with BookMyShow, District, WeWork On Demand, myHQ, Awfis, Skedda, Nexudus, Deskpass, Optix and LiquidSpace. Those apps go from opening the app to a paid booking in 3 to 5 screens. They keep receipts inside each booking or in one list under the profile, not in a tab of their own, and they offer extras next to the total. Booking a desk in the prototype took 6 screens.

**What the pack now says (changed in the prototype 2026-12-17; [proposed] until the owner accepts it at the Sprint 2 demo, OQ75):**

- **Review and pay is one step (FR-BA-015, FR-BA-017, FR-BA-018, FR-BA-051 changed; FR-BA-052 withdrawn).**
  - The booking steps are "Branch and time", "Seat" (when the product has a seat map) and "Review and pay". Before, there were separate "Check details" and "Pay" steps.
  - "Pay ₹…" on the summary starts the 10-minute hold and opens Razorpay Checkout straight away. The customer picks UPI, card, netbanking or wallet inside Razorpay, with UPI first. There is no payment-method screen of our own.
  - The hold screen with its countdown ("B4 is kept for you · Pay within 9:41") still shows when Razorpay is closed, when a payment link is opened, and after a failed payment. "Hold again for 10 minutes" stays.
- **A space card opens its dates (FR-BA-010, FR-BA-011, FR-BA-050 changed).**
  - On Home, a space that books straight away (Instant) opens the find screen of FR-BA-050 directly, the way a cinema app opens on showtimes. Its product page is one tap away under "Details".
  - Request and Enquire spaces still open their product page first, because it explains how they work.
  - "A desk for today · Book now" stays as the fastest path.
- **Extras are offered on Review and pay (FR-BA-011, FR-BA-015 changed).** Add-ons are ticked next to the total they change, as cinema apps offer food after the seats. The product page lists the extras the space offers, but they are no longer ticked there.
- **Home keeps to booking (FR-BA-010, FR-BA-047 changed).** The amenities move off Home. They stay on each product page (FR-BA-011), which is one tap from Home. Home shows the next booking, the branch, "A desk for today", offers, the spaces, other branches and help.
- **Three tabs: Home, Bookings, Profile (FR-BA-033, FR-BA-044 changed).**
  - The Invoices tab goes. Each booking still has its invoice and any credit note to download (booking detail and confirmation).
  - All invoices and credit notes are one list under Profile → Invoices, newest first. A credit note shows a minus amount and "Refund of <invoice number>".
  - The desktop top navigation has the same three places.
- **A simpler seat map (FR-BA-013 changed).**
  - The legend has three states: Free, Your pick and Taken. A seat out of service looks taken. The customer only needs to know that it can't be picked; the tenant still sees out of service in the Tenant Admin.
  - The help line is one sentence: "Tap a free seat, or several for your team. Don't mind where? Skip and we pick one."

**Not taken from the other apps:**
- **Asking for sign-in only at Pay (BookMyShow).** The owner decided on 2026-12-16 that the booking app needs sign-in first (C36, FR-BA-002).
- **Today as the default date, and no time for day products (Deskpass).** The prototype already works this way.

**After launch, to consider:** saved payment methods and UPI intent through Razorpay; WiFi details and access instructions on the pass after self check-in (Deskpass, Awfis).

Affects: F06 (FR-BA-010, 011, 013, 015, 017, 018, 033, 044, 047, 050, 051, 052; US-6.7), 13 (OQ75).
