# C36. The booking app as redesigned in the prototype (added 2026-12-17, v0.7)

> Cowos requirements change record · added 2026-12-17, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request:** on 2026-12-16 the owner redesigned the customer booking app in the prototype (Sprint 1–2 prototypes, `prototypes/booking-app/`). The changes included sign-in before anything else, a sign-in page each tenant designs, a richer Home, and one screen to find a time across branches. On 2026-12-17 the owner asked for the requirements to follow the prototype. The visual style is in DESIGN.md ("Soft app", 2026-12-17).

**What the pack now says (decided by the owner 2026-12-16 and 2026-12-17; details marked [proposed] are open in OQ73):**

- **Sign in first (FR-BA-002 changed; supersedes 2A's guest checkout).**
  - A customer who isn't signed in sees only the sign-in and create-account page. Every other page needs sign-in and returns the customer to the page they asked for.
  - The desk pass link from a message still opens without sign-in (FR-BA-037).
  - The tenant's website stays public; only the booking app is behind sign-in.
  - Checkout therefore has two steps, the summary and then hold and pay. The hold starts at "Reserve and pay" (FR-BA-017).
- **Sign in and create account (FR-BA-001, FR-BA-003 changed).**
  - Two tabs, "Sign in" and "Create account".
  - Sign in takes a mobile number or an email, then a 6-digit code: 5 tries, resend after 30 seconds, and a switch to WhatsApp.
  - An unknown number is told "No account yet" and can create the account with the number already verified, without a second code.
  - Create account asks for name and mobile (verified by code), plus email and company as the tenant sets (optional, required or not asked).
  - Consent and the privacy notice follow FR-BA-003. Marketing consent stays a separate, unticked choice.
- **The tenant designs the sign-in page (new FR-TA-022b, FR-BA-001).**
  - In the website builder the owner chooses the layout (split, cover or banner).
  - The owner adds up to 5 photos, each with alt text, which can be taken from the site's gallery.
  - The owner writes a headline of up to 8 words, a welcome line of up to 25 words and up to 3 highlights.
  - Colours and fonts come from the brand. The page goes live with the next publish.
  - The photos never change on their own; the customer moves between them.
- **Home (FR-BA-010 changed; supersedes 19A's plain list for the booking app).** From the top:
  - the next booking with its pass;
  - the branch, with Change;
  - "A desk for today", with price, desks free and Book now, which opens the seat map;
  - the tenant's public offers;
  - every bookable space as a photo card with what it is good for, a from-price and its availability in words;
  - other branches, the amenities, and help (book a visit, WhatsApp, call, directions).
- **Branch picker (new FR-BA-049).**
  - A sheet lists each branch with photo, address, opening hours, the kinds of space and from-prices.
  - A first-time customer at a multi-branch tenant chooses here first.
  - The product page shows "Also at <branch> (price)".
- **Find a time across branches (new FR-BA-050; supersedes the 1A "any room" merge on this path).**
  - "Choose a date" on a product opens one screen for that kind of space: 14 dates across the top, the length (hours, days or months), and then each branch, the customer's own first.
  - Each branch shows its free times per room, or its free desks, for that date and length.
  - Availability is shown in words as well as colour.
  - A date with nothing free says so and offers the next free day; a load failure says "<Tenant> couldn't load times · Try again" (FR-BA-012).
  - Tapping a time goes on to seats or checkout.
  - The start-times list of FR-BA-012 stays for rescheduling.
- **Product page (FR-BA-011 changed).**
  - It has a price list for every length the product is sold for, "How booking works" in 3 or 4 steps, offers, and the branch with other branches.
  - Add-ons are chosen on the product page.
  - The bar button names the next step: "Choose a date", "See free times", "Ask to book" or "Book a visit".
  - Capacity comes from the product.
- **Seat picker (FR-BA-013 changed).**
  - Tapping a free seat picks it and tapping again removes it.
  - The customer can pick any number of seats up to 20; for more, the app offers an enquiry. The quantity follows the seats picked.
  - "Seat details" opens the preview sheet of FR-BA-013b for the last pick.
  - The bar says what happens next ("Next with A1 · ₹472", "Next with 3 seats", "Skip, give me any free seat").
  - With more than one seat type, Skip first asks which type (R5-2).
- **Progress (new FR-BA-051).** Booking steps show "Step n of N · Next: <step>" with a progress bar.
- **Paying (FR-BA-017 and FR-BA-018 changed; new FR-BA-052).**
  - A Pay screen shows what is kept and the countdown ("B4 is kept for you · Pay within 9:41").
  - The customer chooses UPI, card, netbanking or wallet there before Razorpay opens with that method.
  - After expiry, "Hold again for 10 minutes" re-holds the slot when it is still free.
  - Bill-to-company is chosen on the summary.
- **Confirmation (FR-BA-019 changed).**
  - It reads "You're booked, <first name>", with a "Show entry pass" button that opens the pass and its QR (FR-BA-037), and the other details as before.
  - The QR is on the pass, not on the confirmation.
- **My bookings (FR-BA-030, FR-BA-039 changed; supersedes 32A's "no card stacks" for the booking app).**
  - Upcoming, Past and Cancelled are tabs with counts, and each booking is a card.
  - A pending request can be cancelled by the customer.
  - Week and month bookings that end soon show a "Renew" banner. Hourly bookings can be extended by 1 or 2 hours when the room is free.
- **Customer reschedule (FR-BA-032 changed).**
  - A customer can move a booking up to the reschedule cutoff of its cancellation policy (24 hours before the start by default [proposed, OQ73]), to another time of the same product and length at the same price.
  - A taken seat is replaced by a free seat of the same type, and the pass and check-in code change.
  - After the cutoff, or to change the price, the customer is asked to contact the space. The desk moves it with the price difference (FR-TA-095).
- **App shell (FR-BA-044, FR-BA-045 changed).**
  - The header has the logo (to the app's Home), the branch, and "Talk to <tenant>" (call, WhatsApp, email).
  - Phones have a bottom tab bar (Home, Bookings, Invoices, Profile); desktops have a top navigation.
  - Each page ends with "Need help? Call · WhatsApp".
  - The link back to the website stays (FR-BA-045).
- **Smaller additions:**
  - The pass has a Share button that copies its link.
  - Invoices and credit notes are one list, newest first, with no filter (simplified 2026-12-17: a customer has few documents and rarely a refund). A credit note shows a minus amount and "Refund of <invoice number>".
  - A cabin request takes a start date, 1 to 12 months, one or more cabins, a note, and shows an estimate (FR-BA-020).

**Prototype mistakes, fixed in the prototype on 2026-12-17 (the requirements stay as written):**
- The product page shows "Up to 10 people" for every product instead of its capacity (FR-BA-011).
- "Skip, give me any free seat" doesn't ask the seat type first, so the price can differ from the seat given (R5-2).
- One consent box sets both marketing consent and booking messages on WhatsApp. These must be separate, and marketing stays unticked (FR-BA-003).
- "Almost full" on the find screen is shown by colour only (FR-BA-012).
- Profile has an "Email receipts" off switch, but invoices and service emails always go by email (FR-BA-040).

**Not shown in the prototype yet; still required:**
- Request to Book when the gateway is down (FR-BA-018), and the price-difference message before payment (FR-BA-017).
- The "next free day" on a full date and the load-failure message on the find screen (FR-BA-050).
- Map fit, overview and pinch zoom (DR3-12A), and full-screen photos and "Photos" in the list view (FR-BA-013b).
- The product's own amenities with the tenant's note (FR-BA-047).
- Create or join a company (FR-BA-004).
- The link back to the website (FR-BA-045).
- "Open your pass" at the door when signed out (FR-BA-048).
- Offline pass (FR-BA-037) and notifications (FR-BA-040).

**Open question:**
- **OQ73:** is the customer's reschedule cutoff the tenant's cancellation policy window, or a fixed 24 hours as in the prototype?

Affects: F06 (FR-BA-001, 002, 003, 010, 011, 013, 017, 018, 019, 030, 032, 039, 044 and 045 changed; FR-BA-049 to FR-BA-052 new; US-6.2 and US-6.7 reworded, Draft), F03 (FR-TA-022b new), design doc decisions 1A, 2A, 19A, 27A and 32A superseded for the booking app (DESIGN.md Decisions Log, 2026-12-17), 13 (OQ73), BACKLOG (US-6.2 back to Draft).
