# F06 · Customer booking app

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

The customer booking app: account, browse and book, seat picking, payment, manage bookings and the app shell.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Booking app: Account (was 04 §5.1)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-BA-001 | Customers shall sign up / log in with mobile number + OTP (SMS, with WhatsApp OTP as alternative channel), or email + OTP / magic link. **Changed v0.7 (00 §C36):** two tabs, Sign in and Create account. Sign in takes a mobile number or email and a 6-digit code (5 tries, resend after 30 seconds, WhatsApp as the other channel); an unknown number is told "No account yet" and can create the account already verified. Create account asks for name and a verified mobile, plus email and company as the tenant sets (optional, required or not asked). The page is designed by the tenant (FR-TA-022b). | M | P1 |
| FR-BA-002 | Browsing and availability shall not require login; login is asked at checkout (guest-to-account at checkout with OTP). **Changed v0.7 (00 §C36):** the booking app needs sign-in. Signed out, a customer sees only the sign-in and create-account page; every other page returns them there and back to the page they asked for afterwards. The desk pass link still opens without sign-in (FR-BA-037). The tenant website stays public. This supersedes the guest checkout of 2A. | M | P1 |
| FR-BA-003 | Sign-up shall show a privacy notice (tenant as Data Fiduciary, purposes, rights, grievance contact) and capture separate, unticked consent for marketing messages; consent records stored with timestamp, notice version, channel. **Changed v0.7 (00 §C36):** shown on Create account as "By creating an account you agree to…" with the notice linked; marketing consent is its own unticked box, separate from booking messages on WhatsApp. | M | P1 |
| FR-BA-004 | Profile: name, email, phone, company (join existing via invite or create), GSTIN for invoices, billing address, notification preferences. | M | P1 |
| FR-BA-005 | Customers shall request account deletion and data download from profile (DPDP rights); requests go to the tenant's DPDP queue. | M | P1 |
| FR-BA-006 | Sessions scoped to the tenant host (host-only cookies); a customer of two tenants has two separate accounts. | M | P1 |

### Booking app: Browse and book (was 04 §5.2)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-BA-010 | Home: tenant branding; location name (a selector if more than one location); then "Today: <n> seats left · Day pass ₹<price> · Book" (or the tenant's top product when there is no day pass); then meeting rooms, each with its next free time; then other categories as a plain list. No category tiles or card grid. When every product is Enquire, "Book a tour" is the first row (19A). **Changed v0.7 (00 §C36):** Home shows, from the top: the next booking with its pass; the branch with Change; "A desk for today" with price, desks free and Book now (opens the seat map); the tenant's public offers; every bookable space as a photo card with what it is good for, a from-price and availability in words; other branches; the amenities; and help (book a visit, WhatsApp, call, directions). Cards are allowed here; this supersedes 19A's plain list for the booking app. | M | P1 |
| FR-BA-047 | **Added v0.5 (00 §C17).** Amenities: the booking app home shows the location's amenities (FR-TA-072) as labelled icons, with "See all" when they don't fit one row; the product page shows the product's amenities (FR-BA-011), with the tenant's note and a "Paid" label where set. An amenity is never shown by icon alone. | M | P1 |
| FR-BA-011 | Product page: swipeable photo strip; title, capacity and "from ₹600/hour + GST" on one line; description; amenities as one row of labelled icons; add-ons; one-line policy summary; sticky "Check times" bar (or the booking mode CTA for Request and Enquire products). No card stacks (32A). **Changed v0.7 (00 §C36):** the page adds a price list for every length the product is sold for, "How booking works" in 3 or 4 steps, offers, and the branch with "Also at <branch> (price)". Add-ons are chosen here. The bar button names the next step ("Choose a date", "See free times", "Ask to book", "Book a visit"). Capacity comes from the product. | M | P1 |
| FR-BA-012 | Availability for hourly products: date strip, then duration chips (1h / 2h / half day / full day), then the list of available start times as 44px rows ("10:00 – 12:00 · ₹1,416"). Availability is shown as text ("2 left", "Sold out"), never by colour alone. Start times are a labelled radio group (each option reads "10:00 to 12:00, ₹1,416, available"), with arrow keys to move and Enter or Space to select (1A, 27A). Loading shows skeleton rows; a date with no times shows "Fully booked on <day> · next free: <day time>" with one tap; a closed day says why ("Closed for Diwali"); a load failure shows "<Tenant> couldn't load times · Try again" (9A, 13A, 29A). For day products, a calendar showing remaining capacity; for monthly products, a start date picker with availability check. **Changed v0.7 (00 §C36):** on the booking path, times are found on the find screen (FR-BA-050); this start-times list is used when rescheduling (FR-BA-032). | M | P1 |
| FR-BA-013 | Unit and seat selection: "any room" / "Any available seat" is the one-tap default, and start times merge across units; choosing a specific unit from a list is an optional step (1A). When the product has a seat map and Seat choice is Optional or Required (FR-TA-068b), after date, duration and time the customer sees "Choose your seat": the map with free seats green, booked grey, out of service hatched and the customer's pick gold, a legend, pinch and button zoom, and the seat's tags on tap. For a quantity of N the customer picks N seats. "Seat us together" (adjacent free seats in one tap) ships after launch (CEO review 3, R3-C4). A "List view" toggle shows the same free seats grouped by row, fully operable by keyboard and screen reader (NFR-A11Y-10). Cabins and meeting rooms on a map can be picked the same way. Design (Design Review 3): the seat screen follows the time pick with the map filling the screen and a sticky bar: "Continue with any seat" (Optional) / "Continue with A1" / "2 of 3 picked" / "Pick 1 seat" (Required); the 2A summary shows "Seat A1 · Change"; a seat lost during OTP returns the customer here with OTP kept, no hold started and the seat highlighted (DR3-4A). On phones the map opens fitted to the painted area, centred on the largest free group, with an overview inset; below 24px a tap zooms instead of picking; landscape allowed (DR3-12A). Seat states use fixed semantic tokens with icons, not the tenant palette (DR3-10A). Rooms and cabins: time first (1A), then blocks show free or booked at that time with name and capacity; bar defaults to "Continue with any room" (DR3-15A). Motion: 120ms fill on pick; lost seat pulses twice; reduced motion makes all changes instant (DR3-16A). **Changed v0.7 (00 §C36):** tapping a free seat picks it and tapping again removes it; the customer can pick up to 20 seats (more by enquiry), and the quantity follows the seats picked. "Seat details" opens the preview (FR-BA-013b) for the last pick. The bar says what happens next ("Next with A1 · ₹472", "Next with 3 seats", "Skip, give me any free seat"); with more than one seat type, Skip asks for the type first (R5-2). Cabins and rooms can be added (00 §C34). | M | P1 |
| FR-BA-013a | **Added v0.5 (00 §C15).** Floors and seat types in the seat picker: when a location has more than one published floor, the picker shows a tab per floor with its free-seat count for the chosen time ("1st floor · 9 free"); "Any available seat" picks across floors. The legend lists each seat type with its price for the chosen duration ("Open desk ₹400 · Cubicle ₹650"). Design (Design Review 4): a seat's colour shows only its state (FR-BA-013); its type shows as thick partition edges, with no type colour on the map, and price shows in the chips and on tap, not on the seat (DR4-1A). Layout on phones, top to bottom: floor tabs with free counts; one scrollable row of type chips, each with the partition shape, name and price; the map; the sticky bar. Tapping a chip highlights that type's seats, dims the rest and sets the type for the bar ("Continue with any Cubicle · ₹650"); with several types and no chip chosen the bar reads "Pick a seat or a seat type"; a product with one type has no chip row (DR4-2A). The list view reads each seat's type and price. Customers see the drawn map only, never the uploaded plan picture (DR4-7A). Tapping a seat opens its preview sheet with its type, photos, tags and price (FR-BA-013b, revised v0.6), and the total updates as seats are picked. When a product has more than one seat type, "Any available seat" asks for the seat type first and then assigns a free seat of that type, so the price shown is the price charged; a product with one seat type keeps the one-tap path (eng review 6, R5-2). Free seats are counted per floor and per type in one query, cached with the seat map. Cabins and rooms show their own price on the block. The confirmation, pass and invoice show the floor, seat and seat type ("1st floor · E3 · Cubicle"). | M | P1 |
| FR-BA-013b | **Added v0.6 (00 §C21).** Seat and room preview: tapping a seat, cabin or room on the map (or "Photos" in the list view) opens a sheet with its photos (swipe, pinch to zoom, full screen, alt text for screen readers), label, floor, seat type, tags, capacity for rooms and the price for the chosen time, plus "Pick this seat" (or "Pick this room"). A booked or out-of-service seat opens the same sheet with its state and no pick button. A seat with no photos of its own shows its seat type's photo (FR-TA-068i); with neither, the sheet shows the details only, with no placeholder image. Photos load only when the sheet opens, as responsive variants sized for the screen; the seat map availability response carries only a has-photos flag per seat (NFR-PERF-07). Only photos of the published map version are served (FR-TA-068m, 08 §10). | M | P1 |
| FR-BA-014 | Duration and quantity: hours, days (date range), months; number of seats for day passes. **Changed v0.7 (00 §C34):** on the seat map the customer can also add cabins and meeting rooms to the same booking as the desks, when the cabin or room is public, not "Enquire only" and priced for the same length; a cabin or room picked without any desk is booked on its own, with its own price and booking mode (amended 2026-12-17). Each desk, cabin and room is its own booking sharing one checkout (one hold, one payment, one confirmation). | M | P1 |
| FR-BA-015 | Checkout step 1, summary: slot, total, "Pay to <tenant legal name>", GST collapsed to one tappable line ("incl. GST ₹216 ▸") that expands to the full breakdown (unit price × quantity, add-ons, promo code discount, member discount, tenant convenience fee if enabled, taxable value, CGST/SGST or IGST), and a one-line cancellation policy. **Changed v0.7 (00 §C34):** with cabins or rooms added, the summary has the desks line and one line per cabin or room; a promo code discounts the desks only [proposed, OQ72]. Step 2 is phone OTP (FR-BA-001/002) with the privacy notice, unticked marketing consent (FR-BA-003) and bill-to-company (FR-BA-023). Step 3 is the hold and payment (FR-BA-017). On mobile a sticky bottom bar shows the total and "Pay ₹…" (2A). **Proposed (00 §C39, OQ76):** The summary shows the full-refund deadline as a date and time ("Free cancellation until Thu 18 Dec, 9:00 am") above the policy line. **Proposed (00 §C40, OQ77):** with a day-pass pack (FR-BA-053), "How to pay" offers a pass or paying, and a pass confirms the booking with nothing to pay. | M | P1 |
| FR-BA-016 | Promo code entry with immediate validation and clear error messages; public offers from the tenant shown on the product page. **Changed v0.7 (00 §C25):** a customer-specific code (FR-TA-150a) is accepted only for a signed-in customer it names; for anyone else it gets the same "This code isn't valid" message as an unknown code [proposed]. | M | P1 |
| FR-BA-017 | Holding: the 10-minute hold starts only after OTP verification (checkout step 3), never before (2A). Hold creation re-quotes the price and shows any difference before Razorpay opens. If the slot was taken during OTP, the next free times show inline. Picked seats are held with the slot; if a picked seat was taken, the customer sees "<label> was just booked · pick another seat" on a refreshed map (Pricing Rule #13). The countdown is visible every second; an `aria-live` region announces only at 5 minutes, 1 minute and expiry (27A). The hold is released on expiry or payment failure. If the hold expired and the slot is still free, the customer gets a one-tap retry (9A). **Changed v0.7 (00 §C36):** the customer is signed in before checkout (FR-BA-002), so the hold starts at "Reserve and pay" on the summary. A Pay screen shows what is kept and the countdown ("B4 is kept for you · Pay within 9:41"); after expiry, "Hold again for 10 minutes" re-holds when the slot is still free. | M | P1 |
| FR-BA-018 | Payment via Razorpay Checkout on the tenant's connected account (UPI, cards, netbanking, wallets); success confirmed server-side by signature verification and webhook, never by the client alone. After payment the customer sees "Confirming your payment…" with progress, polled for up to 2 minutes, then "We've got your payment, confirmation is on its way by WhatsApp"; never an error while the webhook is pending. If the slot was lost after payment: "Full refund of ₹X started, 5–7 working days" plus the next free times. If the gateway is down, the app offers Request to Book. Test mode and preview carry an unmistakable ribbon (9A). **Changed v0.7 (00 §C36):** the customer chooses UPI, card, netbanking or wallet on the Pay screen and Razorpay opens with that method (FR-BA-052). | M | P1 |
| FR-BA-019 | Confirmation screen: booking reference, desk pass link and QR (FR-BA-037), details including the seat or unit label when one was assigned, add-to-calendar (Google link + `.ics`), directions link, invoice download (an "Invoice being prepared" placeholder until the PDF is ready, 9A). **Changed v0.7 (00 §C36):** it reads "You're booked, <first name>" and has a "Show entry pass" button; the QR is on the pass (FR-BA-037), not on this screen. | M | P1 |
| FR-BA-020 | Request-to-Book: customer submits request with details; sees "Awaiting confirmation"; receives payment link on approval. **Changed v0.7 (00 §C34):** when any part of a desk-and-cabin booking is Request to book, the whole checkout is sent as one request ("Send request · ₹…") and every part waits for approval together. | M | P1 |
| FR-BA-021 | Enquire / Book a tour: customer picks a tour slot (if configured) or preferred date/time, team size, budget, move-in date; creates a lead; confirmation sent. **Changed v0.7 (00 §C27):** at launch it creates an enquiry sent to the Owner (FR-TA-184); it becomes a lead from Phase 2 (FR-TA-112). | M | P1 |
| FR-BA-022 | Pay with member credits for eligible products; show remaining credits; mixed payment (credits + online) when credits are insufficient. | S | P2 |
| FR-BA-023 | Bill to company: customer chooses personal or company billing at checkout when they belong to a company. | M | P1 |
| FR-BA-024 | Virtual office application: choose plan, upload KYC documents (PAN, ID, address proof, company documents), submit for approval; pay after approval. | S | P2 |
| FR-BA-025 | Membership purchase online (choose plan, start date, pay first cycle + deposit). | S | P2 |
| FR-BA-026 | Resumable booking URL: `/checkout/{bookingRef}` on the booking host and its status endpoint land a UPI return or a reload on the right state (9A). Both require the customer's session; without one, the page asks for OTP and then shows the state; another customer's session gets 404 (R16). | M | P1 |

### Booking app: Manage bookings (was 04 §5.3)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-BA-030 | My bookings: a "Next up" row on top (date, time, room, Show pass), then Upcoming, Past and Cancelled as plain rows with status text, no card stacks. Booking detail shows the desk pass, status, invoice and policy; cancel and reschedule live in the booking detail (32A). **Changed v0.7 (00 §C36):** Upcoming, Past and Cancelled are tabs with counts and each booking is a card (supersedes 32A's "no card stacks" for the booking app). A pending request can be cancelled by the customer. | M | P1 |
| FR-BA-031 | Cancel within policy: show refund amount before confirming; refund to original method or as credit (if offered). **Proposed (00 §C39, OQ76):** The booking detail shows the free-cancellation deadline while the booking is upcoming; a cancelled booking shows its refund status ("Refund of ₹X started on <date>, reaches your account by <date>", then "Refund completed"), with the bank reference (UTR) from Razorpay when known. | M | P1 |
| FR-BA-032 | Reschedule within policy to an available slot; pay or receive credit for price difference. **Changed v0.7 (00 §C36):** up to the reschedule cutoff of the booking's cancellation policy (24 hours before the start by default [proposed, OQ73]), the customer moves it to another time of the same product and length at the same price, using the start-times list (FR-BA-012). A taken seat is replaced by a free seat of the same type; the pass and check-in code change. After the cutoff, or when the price would change, the customer is asked to contact the space, and the desk moves it (FR-TA-095). | S | P1 |
| FR-BA-038 | **Added v0.5 (00 §C16).** Renew or extend a booking: from the ending alert (FR-BA-039) or the booking detail the customer taps "Renew" (day, week and month bookings: the same duration, starting when the current one ends) or "Extend" (hourly bookings: more time after the current end). The app keeps the same seat or unit when it is free for the new period; when it is not, it says so and offers other free seats or units of the same product. For weekly and monthly bookings the seat or unit is held for the current customer until the tenant's renewal deadline (FR-TA-084), so before the deadline it is always free for them. The price is the current price for the new period. The customer reviews, pays through the normal checkout (FR-BA-015 to FR-BA-018) and gets a new confirmation and invoice. The renewal is a new booking linked to the earlier one, under the product's cancellation policy. Request-to-Book products send a renewal request instead. | M | P1 |
| FR-BA-039 | **Added v0.5 (00 §C16).** Booking ending alerts: for every duration the customer is told before the booking ends, on the tenant's timings (FR-TA-084), for example "Your cabin booking at <tenant> ends on 30 Nov. Renew to keep Cabin 2." The Renew link opens FR-BA-038. Channels follow FR-BA-040 and the tenant's settings (FR-TA-170 gains the event "Booking ending"); the messages are charged like other notifications (Pricing Rule #6). No alert is sent when the booking is already renewed or cancelled, or the product has renewals off. My bookings shows "Ends in 2 days · Renew" on the row. While a renewal hold is open, the booking row, the booking detail and the desk pass show "Renew by 28 Nov to keep Cabin 2" with a Renew button; on the last day, "Last day to keep Cabin 2"; after the deadline, while the unit is still free, "Cabin 2 is now open to everyone · Book again". These lines are shown in the app only; no extra paid message is sent (Design Review 4, DR4-4A). **Changed v0.7 (00 §C36):** week and month bookings ending soon show a Renew banner on My bookings; hourly bookings can be extended by 1 or 2 hours when the room is free. | M | P1 |
| FR-BA-033 | Invoices and credit notes list with PDF download. **Proposed (00 §C41, OQ78):** One list, newest first, no filter, reached from the Payments tab (FR-BA-055); a credit note shows a minus amount and "Refund of <invoice number>". | M | P1 |
| FR-BA-034 | Membership page: plan, assigned unit, credits balance and history, renewal date, pay renewal. | S | P2 |
| FR-BA-035 | Company admin: invite/remove team members, view company bookings and invoices. | S | P2 |
| FR-BA-046 | **Added v0.5 (00 §C18).** Check-in code on the pass: the desk pass (FR-BA-037) and the booking detail show a 6-digit check-in code under the QR, for desks where scanning isn't possible. Before the check-in window opens (FR-TA-083) the pass shows "Check-in opens at 9:50" and neither the QR nor the code is accepted; inside the window they are active; after check-in the pass shows "Checked in 10:02". The code is unique among the location's bookings for that day and changes when the booking is rescheduled. | M | P1 |
| FR-BA-048 | **Added v0.7 (00 §C28).** Self check-in at the door, when the location has it on (FR-TA-083). (1) From the desk pass (FR-BA-037): "Check in at the door" opens the camera inside the pass and scans the door QR; no sign-in is needed because the pass token identifies the booking. (2) From the phone's own camera: the door QR opens the booking app's check-in page for that location (`/checkin/<door token>` on the booking host, 00 §C31); a signed-in customer sees their bookings at that location for today; otherwise they sign in with OTP (FR-BA-001) or open their pass. The checks are those of FR-TA-096a: the door token or screen code belongs to this tenant and location and is current, the booking is confirmed, not cancelled and not already checked in, and the time is inside the check-in window. The result fills the screen: green with seat or room and time, or red with the reason, each with an icon and words, never colour alone. Customers can't override the window ("Ask at the desk"). With several bookings at the location inside the window, the customer chooses one or "Check in all" [proposed]. Attempts are limited to 10 per pass or customer in 10 minutes [proposed]. | M | P1 |
| FR-BA-049 | **Added v0.7 (00 §C36).** Branch picker: a sheet lists each branch with its photo, address, opening hours, the kinds of space and from-prices; a first-time customer at a tenant with more than one branch chooses here first, and can change branch from the header at any time. Prices, free desks and times follow the branch. | M | P1 |
| FR-BA-050 | **Added v0.7 (00 §C36).** Find a time: "Choose a date" on a product opens one screen for that kind of space with 14 dates across the top, the length (hours, days or months), and each branch (the customer's own first) with its free times per room, or its free desks, for that date and length. Availability is shown in words as well as colour. A date with nothing free says so and offers the next free day; a load failure says "<Tenant> couldn't load times · Try again". Tapping a time goes on to seats or checkout. Supersedes 1A's "any room" merge on this path. | M | P1 |
| FR-BA-051 | **Added v0.7 (00 §C36).** Booking steps show "Step n of N · Next: <step>" with a progress bar. | S | P1 |
| FR-BA-052 | **Added v0.7 (00 §C36).** Payment method on the Pay screen: UPI, card, netbanking or wallet, chosen before Razorpay Checkout opens with that method (FR-BA-018). **Proposed (00 §C41, OQ78):** The list shows only the methods the tenant turned on (FR-TA-130a). | S | P1 |
| FR-BA-053 | **Proposed v0.7 (00 §C40, OQ77).** Day-pass packs: the customer buys a pack (FR-TA-155) from Payments → Day passes or a "Coming in often?" card on Home, seeing the price, the price per day, the saving and the days to use it in; pays once through Razorpay and gets one GST invoice. At Review and pay, "Use 1 day pass (n left · use by <date>)" or "Pay ₹…", the pass first when there is one; one pass per desk per day, the pack ending first used first; the booking is confirmed at once with no payment and no invoice. Not for extras, add-ons, cabins or rooms booked together, or renewals. Home, "A desk for today", the confirmation and the booking show the balance or "Paid with 1 day pass". Cancelling before the free-cancellation time returns the pass; after it the pass stays used. Packs are not refundable. | M | P1 [proposed] |
| FR-BA-054 | **Proposed v0.7 (00 §C40, OQ77).** Meeting-room guests: on an upcoming or current room booking the booker adds guests by name and Indian mobile (no duplicates), up to the room's capacity with the booker counted; each guest gets their own pass on WhatsApp (`/pass/<ref>?guest=<id>`) showing their name, "Guest of <booker>", room, time and QR, with no 6-digit code and no WiFi. The guest checks in at the door (FR-BA-048) or the desk (FR-TA-096c) in the booking's window, and only the guest is checked in. A guest who hasn't arrived can be removed, and their pass stops working. The booker is told on WhatsApp when a guest arrives, and the booking app shows it on Home and on the booking. | S | P1 [proposed] |
| FR-BA-055 | **Proposed v0.7 (00 §C41, OQ78).** Payments tab, one of four in the tab bar: "To pay" (bookings awaiting payment with the hold time and a Pay button), "Refunds" (each credit note with "On its way · reaches your <method> account by <date>" or "Refunded", and a download), "Day passes" (passes left and the use-by date, linking to the packs page, FR-BA-053), "Payment history" (each invoice with date, method, amount and a download; a link to all invoices and credit notes, FR-BA-033), and "Ways to pay" (the methods the tenant turned on, FR-TA-130a) with "You pay <tenant> directly, through their own Razorpay account". Empty sections are hidden. | S | P1 |
| FR-BA-036 | Self check-in by scanning a QR at the reception (location QR). | C | P2 |
| FR-BA-037 | Desk pass: confirmation messages link to a full-screen pass (`/pass/<token>` on the booking host) with a large QR, first name and last initial, date/time, room or seat, and tenant logo. The link works without login: its token is opaque with no personal data in the URL, HMAC-bound to the booking id and the purpose "pass", expires at booking end, and is revoked on cancel or reschedule. The QR holds a separate short-lived check-in code validated against the tenant at scan. Pass responses send `noindex`, `Referrer-Policy: no-referrer` and `Cache-Control: private`. A service worker scoped to the pass route only caches the opened pass page and QR image for offline use and clears them when the booking ends; Add to Home Screen stays with the PWA (FR-BA-042) (17A, R10, R14). **Proposed (00 §C39, OQ76):** The pass shows "Getting here" before check-in, and the WiFi and house rules once checked in (FR-TA-083a); the WiFi password shows only to the signed-in booker. | M | P1 |

### Booking app: Notifications and app shell (was 04 §5.4)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-BA-040 | Notifications: booking confirmed, request received/approved/declined, payment link, reminder (24h and 1h before for meeting rooms; evening before for day passes), cancelled, refund initiated/processed, invoice issued, membership renewal due. Channels: email always; SMS and/or WhatsApp per tenant settings and customer preference. | M | P1 |
| FR-BA-041 | In-app notification list. | S | P2 |
| FR-BA-042 | PWA: installable, offline shell, web push notifications. | S | P2 |
| FR-BA-043 | "Powered by Cowos" badge under the booking app's pay bar and on the confirmation page, with the same rules as FR-TW-003 (30A). | M | P1 |
| FR-BA-044 | Booking app shall show the tenant's support phone/WhatsApp/email on every page footer and on error screens. Every customer-facing screen, error, email, SMS and WhatsApp speaks as the tenant ("Workloft couldn't load times · Try again"), with the tenant's phone/WhatsApp as the help route; "Cowos" appears only in the badge and "Powered by" lines (29A). **Changed v0.7 (00 §C36):** each page ends with "Need help? Call · WhatsApp", and the header has "Talk to <tenant>" (call, WhatsApp, email). **Proposed (00 §C41, OQ78):** The tab bar and the desktop navigation have four places: Home, Bookings, Payments, Profile; Payments shows a dot when something is waiting to be paid. | M | P1 |
| FR-BA-045 | **Revised v0.6 (00 §C22, 13 D19).** One booking app for every theme: every tenant's booking app has the same structure, screens and layout, whatever website theme the tenant uses. It takes only the tenant's branding from the published site version: logo, favicon, colour roles including the background colour, font pair, button shape and light/dark mode (FR-TA-022, FR-TA-022a). Its header shows the logo and a link back to the website; its footer shows the tenant's contact details and the badge. The edge inlines the branding CSS variables, logo URL and font-face rules with site-config, so there is no unbranded flash. There are no per-theme booking shells, and a new theme needs no booking app change. Replaces the v0.5 per-theme booking shell (16A, R13). CI checks the main bundle ≤200 KB gzip (fonts excluded); visual-regression tests cover the booking app with several sample brandings (light, dark, a dark background colour, a wide logo). **Changed v0.7 (00 §C36):** the header shows the logo (to the app's Home), the branch and "Talk to <tenant>"; phones have a bottom tab bar (Home, Bookings, Invoices, Profile) and desktops a top navigation. The link back to the website stays. | M | P1 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E6 · Customer instant booking -->
**US-6.1 Book a meeting room and pay by UPI** (FR-BA-012, FR-BA-013, FR-BA-015, FR-BA-017, FR-BA-018, FR-BA-019, FR-BA-026)
As a customer, I want to book the boardroom for tomorrow 10–12 and pay with UPI so that it's guaranteed.
- **Given** the Boardroom is free tomorrow 10:00–12:00, **when** I pick tomorrow in the date strip and the 2h duration chip, **then** I see a list of start times including "10:00 – 12:00 · ₹1,416", with availability as text (1A).
- **Given** I chose the 10:00 – 12:00 start time, **when** I tap Continue, **then** I see the summary: slot, total, "Pay to <tenant legal name>", "incl. GST ₹216 ▸" (tap to expand) and a one-line cancellation policy; nothing is held yet (2A).
- **Given** I verified my phone OTP on step 2, **when** step 3 starts, **then** the slot is held for 10 minutes with a visible countdown, the price is re-quoted (any difference shown before Razorpay opens), and Razorpay Checkout opens for the tenant's account (2A).
- **Given** I complete payment, **when** the app is waiting for the server, **then** I see "Confirming your payment…" for up to 2 minutes, never an error, and then a confirmation with my desk pass and QR; I receive email + WhatsApp confirmation within 1 minute with an invoice PDF (or "Invoice being prepared") and add-to-calendar link (9A).
- **Given** someone else took the slot while I was verifying my OTP, **when** the hold is attempted, **then** I'm told the time was just booked and the next free times show inline. A double booking is never created.
- **Given** my hold expired and the slot is still free, **when** I return to checkout, **then** I can retry with one tap (9A).
- **Given** my hold expired and my payment succeeds after the slot was taken by someone else, **when** the late payment is detected, **then** I see "Full refund of ₹1,416 started, 5–7 working days" plus the next free times (9A).
- **Given** I come back from my UPI app or reload, **when** `/checkout/{bookingRef}` opens in my session, **then** I land on the booking's current state; without my session I'm asked for OTP first, and another customer's session gets 404 (R16).

<!-- E6 · Customer instant booking -->
**US-6.2 Sign in with a code** (FR-BA-001, FR-BA-002, FR-BA-003) · Amended 2026-12-17 (C36) · **Draft, not approved**
As a customer, I want to sign in with a code sent to my phone so that my bookings, passes and invoices are in one place.
- **Given** I'm not signed in, **when** I open any page of the booking app except a pass link, **then** I see the tenant's sign-in page, and after signing in I'm back on the page I asked for.
- **Given** I enter my mobile and the 6-digit code, **when** the code is right, **then** I'm signed in; after 5 wrong codes I must ask for a new one, which I can do after 30 seconds, by SMS or WhatsApp.
- **Given** my number has no account, **when** I verify it, **then** I'm told "No account yet" and can create the account without a second code.
- **Given** I create an account, **when** I see the form, **then** it asks for my name and mobile, email and company only as the space sets, links the privacy notice, and has an unticked marketing box separate from booking messages; my choice is stored with the notice version.

<!-- E6 · Customer instant booking -->
**US-6.4 Pick my seat like a movie ticket** (FR-BA-013, FR-BA-017, FR-BA-019, NFR-A11Y-10)
As a freelancer, I want to choose a window seat when I book a day pass so that I know where I'll sit before I arrive.
- **Given** the day pass product has a seat map with Seat choice Optional, **when** I choose 12 Nov, **then** I see "Choose your seat" with free seats green, booked grey, out of service hatched, and an "Any available seat" button that books without picking.
- **Given** I tap A1 (window, power), **when** it turns gold and I continue, **then** checkout shows "Seat A1" and my hold covers A1 for 10 minutes.
- **Given** someone else books A1 while I verify my OTP, **when** my hold is created, **then** I see "A1 was just booked · pick another seat" on a refreshed map, and nothing is charged.
- *(After launch, R3-C4)* **Given** I book 3 seats, **when** I tap "Seat us together", **then** 3 adjacent free seats are picked for me, and I can change any of them.
- **Given** I use a screen reader, **when** I switch to List view, **then** I can pick the same free seats grouped by row, each read as "A1, window, free".
- **Given** my booking is confirmed, **when** I open the confirmation and desk pass, **then** both show seat A1.

<!-- E6 · Customer instant booking -->
**US-6.5 Choose a floor and a seat type** (FR-BA-013a) · Added v0.5
As a customer, I want to see each floor and what each kind of seat costs so that I pick the seat that suits me.
- **Given** the space has two published floors, **when** I open "Choose your seat", **then** I see a tab per floor with its free-seat count and can switch between them.
- **Given** the legend shows "Open desk ₹400 · Cubicle ₹650", **when** I pick cubicle E3 on the 1st floor, **then** the total shows ₹650 plus GST and my confirmation says "1st floor · E3 · Cubicle".

<!-- E6 · Customer instant booking -->
**US-6.10 Book desks and a cabin together** (FR-BA-014, FR-BA-015, FR-BA-020, FR-TA-093) · Added v0.7 (C34) · **Draft, not approved**
As a team lead, I want to book two desks and a cabin in one go so that I pay once and get one confirmation.
- **Given** I'm booking day passes on the map, **when** I pick D7 and D8 and tap Neem room, **then** the room shows "Added" and the bar reads "Next with 2 seats + Neem".
- **Given** Cabin 1 is sold only by the week or month, **when** I tap it on a day booking, **then** I'm told so and it isn't added.
- **Given** I tap only Cabin 1 on a month booking, **when** I continue, **then** checkout shows Cabin 1 alone at its monthly price, with "Send request" because cabins need the space's OK; no desk is needed.
- **Given** two desks and a room, **when** I reach checkout, **then** I see a desks line and a room line, one total, and one payment confirms all three.
- **Given** the room was just booked by someone else, **when** my hold is created, **then** I'm told which one went, I go back to the map, and nothing is charged.
- **Given** Cabin 1 is Request to book, **when** I add it to a month booking, **then** the button reads "Send request · ₹…", and when the tenant approves, one payment link covers the desks and the cabin.

<!-- E6 · Customer instant booking -->
**US-6.9 See the seat or cabin before I pick it** (FR-BA-013b) · Added v0.6 · **Draft, not approved**
As a customer, I want to see a photo of a seat or cabin before I pick it so that I know what I'm paying for.
- **Given** cubicle E3 has 2 photos, **when** I tap it, **then** a sheet shows the photos, "1st floor · E3 · Cubicle", its tags and ₹650, with "Pick this seat".
- **Given** open desk A4 has no photos but the Open desk type has one, **when** I tap A4, **then** the sheet shows the Open desk photo.
- **Given** B2 is booked, **when** I tap it, **then** I can see its photos and that it is booked, with no pick button.
- **Given** I use a screen reader in the list view, **when** I open "Photos" for E3, **then** each photo's alt text is read.
- **Given** I'm on a slow 4G phone, **when** the seat map opens, **then** no seat photos download until I open a seat.
- **Given** a seat's photo exists only in a draft map version, **when** I tap that seat in the live booking app, **then** no draft photo is shown or served (not found), only the photos of the published map (test: draft-photo returns not found; FR-TA-068m).

<!-- E6 · Customer instant booking -->
**US-6.6 Show my desk pass at the door** (FR-BA-037, FR-BA-019) · **Draft, not approved**
As a customer, I want a pass on my phone so that I can get in without searching my email.
- **Given** my booking is confirmed, **when** I open the pass link without signing in, **then** I see a large QR, my first name and last initial, date, time, room or seat and the space's logo.
- **Given** my booking is cancelled, rescheduled or over, **when** I open the old link, **then** it no longer works.
- **Given** I opened the pass earlier and now have no network, **when** I open it again before the booking ends, **then** the pass and QR still show.
- **Given** someone reads the link address, **when** they inspect it, **then** it holds no name, phone or email.

<!-- E6 · Customer instant booking -->
**US-6.7 Find what to book** (FR-BA-010, 011, 014, 043, 044, 045, 049, 050, FR-EM-003) · Amended 2026-12-17 (C36) · **Draft, not approved**
As a customer, I want to see what's free and what it costs so that I can book in a few taps.
- **Given** seats are free today, **when** I open the app, **then** I see "A desk for today" with the price, how many desks are free and Book now, then every space as a photo card with a from-price and its availability in words.
- **Given** the space has two branches, **when** I open the app the first time, **then** I choose a branch from a list with photos, addresses, hours and from-prices, and I can change it from the header.
- **Given** a meeting room page, **when** I tap "Choose a date", **then** I see 14 dates, the lengths, and each branch's free times for that date, my branch first, and tapping a time takes me on to book.
- **Given** a product page, **when** it opens, **then** I see photos, capacity, a price for every length, how booking works, add-ons and offers.
- **Given** an error, **when** it shows, **then** it speaks as the space and gives the space's phone or WhatsApp.
- **Given** the space set a return link, **when** I press "return to website", **then** I go there.

<!-- E6 · Customer instant booking -->
**US-6.8 See my bookings, invoices and profile** (FR-BA-004, 006, 030, 033) · **Draft, not approved**
As a customer, I want my bookings and invoices in one place so that I don't search my email.
- **Given** I have bookings, **when** I open My bookings, **then** the next one is on top with "Show pass", followed by Upcoming, Past and Cancelled.
- **Given** a paid booking, **when** I open Invoices, **then** I can download its invoice and any credit note.
- **Given** I add my company GSTIN to my profile, **when** I next book, **then** I can bill to the company.
- **Given** I use two spaces on Cowos, **when** I sign in to one, **then** I'm not signed in to the other and neither sees the other's data.

## User flows

### Flow 3 · Customer booking → payment → confirmation (Instant Book)

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant BA as Booking App (SPA)
    participant API as Cowos API
    participant DB as PostgreSQL
    participant RZ as Razorpay (tenant account)
    participant W as Worker / Notifications

    C->>BA: Open booking.acmehub.in, pick Boardroom
    C->>BA: Date strip: tomorrow · duration chip: 2h
    BA->>API: GET /public/availability?product&date&duration (tenant from Host)
    API->>DB: free start times (rules, buffers, holidays, existing bookings),<br/>merged across units for "any room"
    API-->>BA: start times with price and text availability
    BA->>C: Start-times list ("10:00 – 12:00 · ₹1,416")
    C->>BA: Choose 10:00 – 12:00, Continue
    opt Product has a seat map (Seat choice Optional or Required)
        BA->>API: GET /public/seat-maps/{id}/availability?start&end
        API-->>BA: layout + free / booked / out of service per seat
        BA->>C: Choose your seat (map or List view), or Any available seat
        C->>BA: Tap A1 (turns gold), Continue
    end
    BA->>C: Step 1 summary: slot, total, "Pay to (tenant legal name)",<br/>"incl. GST ₹216 ▸", one-line cancellation policy
    C->>BA: Continue
    BA->>C: Step 2 phone OTP (if not logged in)<br/>privacy notice, unticked marketing consent, bill-to-company
    C->>BA: Verify OTP
    BA->>API: POST /public/bookings/holds {unit or any, seatIds, start, end, addOns, coupon}
    API->>DB: INSERT booking status=Held, expires_at=now+10m<br/>(exclusion constraint blocks overlaps)
    alt Slot taken during OTP
        DB-->>API: constraint violation
        API-->>BA: 409 + next free times
        BA->>C: Next free times inline
    end
    API->>API: Re-quote price
    API->>RZ: Create order (amount, receipt=booking id) using tenant credentials
    RZ-->>API: order_id
    API-->>BA: hold + order_id + price breakdown (+ any price difference)
    BA->>C: Step 3: 10-minute countdown, any price difference shown
    BA->>RZ: Open Checkout (UPI / card / netbanking)
    C->>RZ: Pays
    RZ-->>BA: payment_id + signature
    BA->>C: "Confirming your payment…" (poll up to 2 min)
    BA->>API: POST /public/payments/verify
    API->>API: Verify signature (HMAC)
    API->>DB: Payment=Captured, Booking=Confirmed (idempotent)
    RZ-->>API: Webhook payment.captured (backup path, idempotent)
    API->>W: BookingConfirmed event (outbox)
    W->>W: Generate invoice number + PDF
    W->>C: Email (invoice, .ics) + WhatsApp/SMS confirmation<br/>with desk pass link
    W->>W: Notify tenant staff
    API-->>BA: Confirmed
    BA->>C: Confirmation: desk pass + QR, .ics,<br/>invoice (or "Invoice being prepared")
```

The hold starts only after OTP, never before (2A). A UPI return or a reload opens `/checkout/{bookingRef}` on the booking host, which needs the customer's session; without one the page asks for OTP and then shows the booking's state (R16).

Edge cases handled:
| Case | Behaviour |
|------|-----------|
| Customer closes the browser after paying | Webhook confirms the booking; customer gets notifications anyway |
| Webhook slower than the client | "Confirming your payment…" for up to 2 minutes, then "We've got your payment, confirmation is on its way by WhatsApp"; never an error (9A) |
| Hold expires during payment, slot still free | Late capture confirms the booking |
| Hold expired before payment, slot still free | One-tap retry with a new hold (9A) |
| Hold expires, slot taken by someone else, payment captured | Automatic full refund: "Full refund of ₹X started, 5–7 working days" plus the next free times (9A) |
| Price changed between summary and hold | Hold re-quotes the price; the difference shows before Razorpay opens (2A) |
| Payment fails | Hold released immediately; customer can retry with a new hold |
| Webhook arrives before client verify | Same idempotency key (gateway payment id); second call is a no-op |
| Gateway down | App offers Request to Book (9A) |
| Tenant in `Restricted` state | Hold creation refused; booking app shows "Call / WhatsApp to book" with the tenant's contacts (10A) |
| Tenant `Suspended` | Website shows the suspended page; no new holds (10A, CEO-A1) |
## Related

- Changes: [C15](../changes/C15-layout-floors-an-uploaded-floor-plan-to.md), [C16](../changes/C16-renewals-and-booking-ending-alerts.md), [C17](../changes/C17-amenities-the-tenant-configures.md), [C18](../changes/C18-validating-a-booking-at-the-desk-qr.md), [C21](../changes/C21-photos-of-each-seat-cabin-and-room.md), [C22](../changes/C22-five-structural-website-themes-for-different-kinds.md), [C25](../changes/C25-promo-codes-for-a-particular-customer.md), [C27](../changes/C27-leads-plans-and-billing-in-tenant-admin.md), [C28](../changes/C28-customers-check-themselves-in-by-scanning-a.md), [C31](../changes/C31-all-urls-on-scrimpifysoftware-com.md)
- Non-functional requirements (in [07](../07-non-functional-requirements.md)): NFR-A11Y-10, NFR-PERF-07
