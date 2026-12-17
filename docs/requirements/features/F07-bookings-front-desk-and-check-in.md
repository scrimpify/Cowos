# F07 · Bookings, front desk and check-in

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

Booking management in Tenant Admin, cancellations and refunds, renewals, the check-in window, desk validation and self check-in at the door.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Policies (was 04 §3.6)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-083 | **Added v0.5 (00 §C18).** Check-in rules, per location: "Check-in opens" N minutes before the booking's start time (0 to 120, default 10). A check-in attempt before that is refused and shows the time it opens. Check-in closes at the booking's end. The no-show grace of FR-TA-096 stays (default 30 minutes after the start). For bookings longer than one day the window applies each day, from the booking's daily start or the location's opening time (13 OQ47). **Changed v0.7 (00 §C28):** the same rules add "Self check-in" (off by default) and the door QR for the location, the printed poster (FR-TA-096b). **Changed 2026-12-08 (CEO review 5, R5-C3):** the Door screen option is after launch, so there is no door QR type to choose at launch. | M | P1 |
| FR-TA-083a | **Proposed v0.7 (00 §C39, OQ76).** On arrival, per location: "Getting here and getting in" (up to 300 characters), the WiFi name and password, and up to 5 house rules, set in Settings. The desk pass shows "Getting here" before check-in, and the WiFi (with Copy, to the signed-in booker only) and the house rules once checked in (FR-BA-037). | S | P1 |
| FR-TA-084 | **Added v0.5 (00 §C16).** Renewal rules, per product: renewals on or off (on by default for Instant Book products), and when the "booking ending" alerts go out. Defaults by duration: monthly, 7 days and 2 days before the end; weekly, 2 days before; daily, 3 hours before the end; hourly, 15 minutes before the end and only when the next slot is free. The tenant can change each timing or turn an alert off. Renewal hold (CEO review 4, R4-1, decided 2026-11-11): for weekly and monthly bookings, the same seat or unit can be booked for the next period only by the current customer until a deadline the tenant sets per product (default 2 days before the end; 0 switches the hold off). After the deadline it is open to everyone. Hourly and daily bookings are not held. The alerts state the deadline. Build rules (eng review 6): the hold is an allocation under the same exclusion constraint as bookings and checkout holds, so there is one answer to "is this seat free"; availability ignores a hold once its deadline has passed, and the existing hold-expiry job (FR-PL-051) removes it; cancelling the booking ends the hold and rescheduling moves it; an unpaid or abandoned renewal never extends the hold; the alerts are sent by the existing reminder job, which must run at least every 5 minutes for hourly bookings. | M | P1 |

### Tenant Admin: Bookings and front desk (was 04 §3.7)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-090 | Bookings calendar: day/week/month views, filter by location/product/unit/status, colour by status; resource timeline view for meeting rooms. | M | P1 |
| FR-TA-091 | Today view for front desk: first a "Now / next" timeline of today's arrivals with a Check-in button per row; always visible, Scan QR and "Walk-in day pass + cash" (one screen, about 10 seconds); below, an exceptions strip (requests with SLA countdown, unpaid bookings). Designed for 390px phones first; two columns on desktop. Visitor count is on the dashboard (FR-TA-173) (6A). | M | P1 |
| FR-TA-091a | **Added v0.7 (00 §C33).** Walk-ins verify their phone: in "Add a walk-in" staff enter the phone first; a new or unverified number gets a 6-digit OTP on WhatsApp, or SMS on request, valid 10 minutes with 3 wrong tries [proposed, OQ71]; the right OTP books and checks in in one step and sets the customer's phone as verified. A customer whose phone is already verified (an earlier desk OTP, or a booking app sign-in, FR-BA-001) skips the OTP. Without the OTP only a Manager or the Owner can go on, choosing a reason that goes in the booking history and the audit log (FR-TA-178); the phone stays unverified. Walk-ins are not asked for the check-in code (FR-TA-096a). | M | P1 |
| FR-TA-092 | Staff shall create a booking for a customer (search or quick-create customer), choose payment: send payment link, record offline payment, use member credits, or mark complimentary (with reason, Owner/Manager only). | M | P1 |
| FR-TA-093 | Approve / decline Request-to-Book requests with optional message; approval sends payment link; auto-decline after the configured SLA. **Changed v0.7 (00 §C34):** approving sets the booking to Awaiting payment; a request made with desks and a cabin is approved or declined as one, with one payment link. | M | P1 |
| FR-TA-094 | Cancel a booking: system calculates the refund per policy; Owner/Manager may override amount with a reason; refund executes via gateway or as credit; cancellation notifications sent. When a gateway refund fails, the Today view pins the failure (DR2-12A). "Refunded another way" (UPI/bank reference, audited) is enabled only when the gateway refund is in a final failed state with no retry pending, and recording it disables Retry; refund states (Failed, Retrying, Refunded, RefundedManually) change only through one guarded transition (R24). **Clarified 2026-12-17 (prototype):** staff say who is cancelling, the customer or the space; when the space cancels, a full refund is the default and is not an override. The refund choices are: as the policy says, full, none, or another amount up to what is left after earlier refunds; anything but the policy amount needs an Owner or Manager and a reason, and goes in the audit log (FR-TA-178) with both amounts. The refund goes back the way they paid or in cash at the desk, and a credit note is made (FR-TA-137). | M | P1 |
| FR-TA-095 | Reschedule a booking to an available slot; price difference handled (charge link or credit). **Clarified 2026-12-17 (prototype):** "Move or change seat" picks a new date (a week or month booking keeps its length), a new start time for hourly bookings from the free times, and keeps the seat or unit when free or picks another free one. When the new seat costs less, the difference is refunded with a credit note; when it costs more, it is collected at the desk (an invoice) or sent by payment link. A difference sent by link is owed, not paid: refunds and the paid total leave it out until it is paid or recorded at the desk (09 Booking.price_difference_due), and a later move to a cheaper seat reduces it before refunding. An unpaid booking simply gets the new price. The booking history records who moved it and from what. | S | P1 |
| FR-TA-095a | **Added v0.5 (00 §C16).** Staff can renew or extend a booking for a customer from the booking detail: the same seat or unit when it is free, otherwise staff pick another; payment by link or an offline method (FR-TA-134). The Today view lists monthly and weekly bookings that end within the alert period and are not renewed. | S | P1 |
| FR-TA-096 | Check-in by scanning the QR on the customer's desk pass (FR-BA-037) with the device camera, or by typing the check-in code (FR-TA-096a); **changed v0.7 (00 §C35): there is no check-in by tapping without the code or QR, except walk-ins (FR-TA-091a);** the QR holds a short-lived check-in code validated against the tenant at scan (R10). Mark no-show after configurable grace (default 30 min). | S | P1 |
| FR-TA-096a | **Added v0.5 (00 §C18).** Validating a booking at the desk: staff validate a customer either by scanning the pass QR (FR-TA-096) or by typing the customer's 6-digit check-in code (FR-BA-046) in Today view → Check in. The system checks that the code belongs to this tenant and location, that the booking is confirmed, not cancelled and not already checked in, and that the time is inside the check-in window (FR-TA-083). A valid check shows the customer's name, product, seat or room and time. A refusal gives the reason ("Check-in opens at 9:50", "Booking is for tomorrow", "Already checked in at 10:02", "Cancelled"). An Owner or Manager can check a customer in outside the window with a reason; this is audited. After 5 wrong codes in 10 minutes from one staff account, code entry pauses for 5 minutes. Screen (Design Review 4, DR4-6A): Today → Check in opens the camera with a "Type code" button beneath it; Type code shows six large digit boxes with the number keypad and submits on the sixth digit. The result fills the screen, green with the customer's name, seat or room and time, or red with the reason, each with an icon and words, never colour alone; "Next customer" returns to the camera. Controls are at least 44 pixels. Owners and Managers see "Check in anyway" on a refusal, which asks for the reason. **Changed v0.7 (00 §C35):** a wrong code that belongs to another of today's bookings names that customer. "They can't show the code" lets an Owner or Manager check the customer in without it, choosing a reason (phone dead or lost, message not received, known regular with ID checked), recorded in the booking history and the audit log (FR-TA-178); Front desk staff are told to ask a manager. | M | P1 |
| FR-TA-096b | **Added v0.7 (00 §C28).** Door QR for self check-in, per location, when self check-in is on (FR-TA-083). **Printed poster:** Tenant Admin makes a printable poster (A4 and A5) with the tenant's logo, the location name, "Scan to check in" and a QR holding the location's door token; the token has no personal data and opens only that location's check-in page (FR-BA-048). "Make a new poster" replaces the token, so old posters stop working; this is audited. **Poster only at launch (CEO review 5, R5-C3, 2026-12-08):** the door screen (a linked tablet or TV showing a QR that changes every 30 seconds, each code accepted for 60 seconds, an offline message and a revocable device link) is after launch, when a tenant asks for it (TODOS.md "Door screen for self check-in"); a photo of a poster can check in someone who is not at the door, which the check-in window and the Manager undo still limit. Today view shows each check-in's method: Desk QR, Desk code, Manual or Self (poster). An Owner or Manager can undo a self check-in with a reason (audited) [proposed]. | M | P1 |
| FR-TA-096c | **Proposed v0.7 (00 §C40, OQ77).** Meeting-room guests at the front desk: Arrivals lists each guest (FR-BA-054) under the booking with "Expected" or "Arrived <time>" and a "Check in" button; a booking stays under "Still to come" while a guest hasn't arrived, even when the booker has checked in. Checking in a guest tells the booker on WhatsApp. | S | P1 [proposed] |
| FR-TA-097 | Booking detail shows full timeline: created, held, paid, invoiced, notifications sent (with delivery status), check-in, changes, refunds, with actor for each event. | M | P1 |
| FR-TA-098 | Recurring bookings for meeting rooms (weekly, N occurrences) created by staff. | C | P2 |
| FR-TA-099 | Waitlist for fully booked day passes/events. | C | P3 |

### Platform services (was 04 §8)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-PL-051 | Booking hold expiry job: release holds after 10 minutes; late payment success after expiry triggers auto-refund if the slot was taken, or confirmation if still free. | M | P1 |
| FR-PL-080 | Calendar: generate `.ics` per booking; Google Calendar add link. | M | P1 |
| FR-PL-081 | One-way push of meeting-room bookings to a tenant's Google/Outlook resource calendar. | C | P3 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E8 · Booking management and front desk -->
**US-8.1 Customer cancels within policy** (FR-BA-031, FR-TA-094, FR-PL-050)
As a customer, I want to cancel a booking and see my refund before confirming so that there are no surprises.
- **Given** a confirmed booking 30 hours away with 100% refund tier, **when** I tap Cancel, **then** I see "You'll get ₹1,416 back to your original payment method in 5–7 working days", and after confirming, the booking is `Cancelled`, a refund is created on the tenant's Razorpay account, and a credit note is issued.
- **Given** the refund fails at the gateway, **when** the failure webhook arrives, **then** the tenant sees a "Refund failed" alert with a retry action, and I'm told the tenant will contact me.

<!-- E8 · Booking management and front desk -->
**US-8.2 Front desk check-in** (FR-TA-091, FR-TA-096)
As a front-desk executive, I want to scan a customer's QR code so that check-in takes seconds.
- **Given** a day-pass booking for today, **when** I scan its QR code with the admin app on my phone, **then** the booking shows "Checked in at 09:42 by Sneha".
- **Given** I scan a QR for a booking at another tenant or another date, **when** the scan completes, **then** I see "Not valid here/today" without revealing the other booking's details.
- *(Added v0.7, C35)* **Given** a customer booked in the app is at the desk, **when** I tap Check in, **then** I'm asked for their 6-digit code or a QR scan, and there is no way to check them in with a tap alone.
- *(Added v0.7, C35)* **Given** the customer's phone is dead, **when** a Manager chooses "They can't show the code" and a reason, **then** they are checked in and the reason is in the booking history and the audit log; as Front desk staff I'm told to ask a manager.

<!-- E8 · Booking management and front desk -->
**US-8.3 Owner overrides a refund** (FR-TA-094)
As a tenant owner, I want to give a full refund outside the policy so that I can keep a good customer happy.
- **Given** the policy gives 0% refund, **when** I choose "Override" and enter ₹1,416 with reason "Power outage", **then** the refund is processed, the audit log records my name, the policy amount, the override amount and the reason.

<!-- E8 · Booking management and front desk -->
**US-8.4 Reschedule** (FR-BA-032, FR-TA-095)
As a customer, I want to move my meeting from Tuesday to Wednesday so that I don't lose my money.
- **Given** I'm before the free-cancellation cutoff and Wednesday 10–12 is free, **when** I reschedule, **then** the booking moves, no extra payment is required for the same price, and both of us get updated notifications with a new `.ics`.

<!-- E8 · Booking management and front desk -->
**US-8.5 Renew my booking** (FR-BA-038, FR-TA-095a) · Added v0.5
As a customer, I want to renew before my booking ends so that I keep my seat.
- **Given** my month in Cabin 2 ends on 30 Nov and Cabin 2 is free in December, **when** I tap Renew and pay, **then** I have a new booking for Cabin 2 from 1 Dec with its own invoice.
- **Given** Cabin 2 is already booked for December, **when** I tap Renew, **then** I'm told Cabin 2 isn't free and offered the other free cabins.
- **Given** my meeting room ends at 12:00 and 12:00–13:00 is free, **when** I tap Extend by 1 hour and pay, **then** my booking runs to 13:00.

<!-- E8 · Booking management and front desk -->
**US-8.6 Be told my booking is ending** (FR-BA-039, FR-TA-084) · Added v0.5
As a customer, I want a reminder before my booking ends so that I don't lose my place by accident.
- **Given** the tenant's monthly alerts are at 7 and 2 days, **when** my monthly booking is 7 days from its end and not renewed, **then** I get "Your cabin booking ends on 30 Nov. Renew to keep Cabin 2." with a Renew link.
- **Given** I already renewed, **when** the 2-day alert time comes, **then** nothing is sent.
- **Given** my hourly booking ends in 15 minutes and the next slot is taken, **when** the alert time comes, **then** no "extend" alert is sent.

<!-- E8 · Booking management and front desk -->
**US-8.7 Validate a booking inside the check-in window** (FR-TA-083, FR-TA-096a, FR-BA-046) · Added v0.5
As front desk staff, I want to validate a customer by QR or code only close to their booking time so that people can't use a booking early.
- **Given** check-in opens 10 minutes before the start and a booking starts at 10:00, **when** I scan the pass at 9:40, **then** I see "Check-in opens at 9:50" and the customer is not checked in.
- **Given** it is 9:55 and my camera doesn't work, **when** I type the customer's 6-digit code, **then** I see their name, seat and time and they are checked in.
- **Given** a customer arrives 30 minutes early and I'm a Manager, **when** I check them in with the reason "arrived early", **then** they are checked in and the override is in the audit log.

<!-- E8 · Booking management and front desk -->
**US-8.10 See bookings on a calendar and their history** (FR-TA-090, FR-TA-097) · **Draft, not approved**
As front desk staff, I want a calendar and a timeline so that I can answer any question about a booking.
- **Given** bookings this week, **when** I open the calendar, **then** I can switch day, week and month, filter by location, product, unit and status, and see meeting rooms on a timeline.
- **Given** a booking, **when** I open it, **then** I see when it was created, held, paid, invoiced, messaged (with delivery status), checked in, changed and refunded, and by whom.

<!-- E8 · Booking management and front desk -->
**US-8.11 Book for a customer** (FR-TA-092, FR-TA-159 S, FR-PL-080) · **Draft, not approved**
As front desk staff, I want to book for someone on the phone or at the desk so that every booking is recorded.
- **Given** a caller, **when** I create a booking and choose "Send payment link", **then** the slot is held until the link expires and they get the link.
- **Given** I'm Staff, **when** I try to mark it complimentary, **then** I can't; a Manager can, with a reason.
- **Given** a promo code, **when** I apply it for the customer, **then** the same rules apply as online.
- **Given** the booking is confirmed, **when** the customer gets the message, **then** it has a calendar file and a Google Calendar link.

<!-- E8 · Booking management and front desk -->
**US-8.16 Verify a walk-in's phone with an OTP** (FR-TA-091a, FR-TA-178) · Added v0.7 (C33) · **Draft, not approved**
As front desk staff, I want a walk-in to confirm their phone with an OTP so that their pass, invoice and alerts reach a real number and every walk-in is a real customer.
- **Given** a walk-in with a new phone number, **when** I enter it and choose "Send OTP on WhatsApp", **then** they get a 6-digit OTP and I can't book until I type it in.
- **Given** I type the right OTP, **when** it is checked, **then** the booking is made and checked in in one step, and the customer's phone is marked verified.
- **Given** I type a wrong OTP three times, **when** I try again, **then** I must send a new OTP.
- **Given** a returning customer whose phone is verified, or who has signed in to the booking app, **when** I enter their number, **then** I see their name and book without an OTP.
- **Given** the OTP didn't arrive, **when** a Manager or the Owner chooses a reason and books without it, **then** the reason is in the booking history and the audit log, and the next visit asks for the OTP again.
- **Given** I'm front desk staff, **when** the OTP didn't arrive, **then** I'm told to ask a manager or to send it by SMS instead.

<!-- E8 · Booking management and front desk -->
**US-8.14 Let customers check themselves in at the door** (FR-TA-083, FR-TA-096b) · Added v0.7 · Approved 2026-12-08 · Amended 2026-12-08 (CEO review 5, R5-C3): poster only at launch
As an owner, I want customers to check themselves in by scanning a QR at the door so that my front desk isn't a queue.
- **Given** self check-in is off for a location, **when** a customer scans an old door QR there, **then** they see "Self check-in isn't available here · Ask at the desk" and nothing is checked in.
- **Given** I turn self check-in on with Printed poster, **when** I download the poster, **then** it shows my logo, the location name, "Scan to check in" and a QR that opens only this location's check-in page.
- **Given** a poster is printed, **when** I choose "Make a new poster", **then** a scan of the old poster is refused and the change is in the audit log.
- **Given** I open the self check-in settings for a location, **when** I look for a door screen option, **then** there is none at launch: the printed poster is the only door QR (CEO review 5, R5-C3).
- **Given** a customer checked themselves in, **when** I open Today, **then** I see "Self (poster)" and the time, and as a Manager I can undo it with a reason.

<!-- E8 · Booking management and front desk -->
**US-8.15 Check myself in at the door** (FR-BA-048, FR-BA-037, FR-TA-096a) · Added v0.7 · Approved 2026-12-08
As a customer, I want to scan the QR at the door so that I can go straight to my seat.
- **Given** my booking starts at 10:00, check-in opens 10 minutes before and it is 9:55, **when** I open my pass, tap "Check in at the door" and scan the door QR, **then** I see my seat and time in green and I am checked in, without signing in.
- **Given** it is 9:40, **when** I scan the door QR, **then** I see "Check-in opens at 9:50" and I am not checked in.
- **Given** I scan the door QR with my phone's camera and I'm not signed in, **when** I sign in with the OTP, **then** I see my bookings at this location for today and can check in.
- **Given** I have a desk and a meeting room here inside the window, **when** I scan, **then** I choose which to check in, or check in both.
- **Given** I scan another space's door QR, **when** the page opens, **then** none of my bookings is checked in and I'm told the booking isn't at this location.

## User flows

### Flow 4 · Cancellation and refund

```mermaid
flowchart TD
    A{Who cancels?} -- Customer --> B[Open booking, tap Cancel]
    A -- Tenant staff --> C[Open booking in admin, Cancel]
    B --> D[System computes refund from policy tier<br/>shows amount + destination]
    C --> E{Override?}
    E -- No --> D2[Policy amount<br/>tenant-initiated = 100%]
    E -- Yes, Owner/Manager --> F[Enter amount + reason<br/>audited]
    D --> G{Customer confirms?}
    G -- No --> Z[No change]
    G -- Yes --> H
    D2 --> H
    F --> H[Booking = Cancelled<br/>slot released immediately]
    H --> I{Refund amount > 0?}
    I -- No --> N
    I -- Yes --> J{Destination}
    J -- Original method --> K[Refund API on tenant Razorpay account<br/>Refund = Pending]
    J -- Account credit --> L[Credit ledger entry]
    K --> M{Webhook result}
    M -- processed --> M1[Refund = Processed]
    M -- failed --> M2[Refund = Failed<br/>alert tenant, retry action]
    L --> N
    M1 --> N[Credit note issued if invoice exists]
    N --> O[Notify customer + tenant<br/>email + WhatsApp/SMS]
```

Notes:
- Refunds come from the tenant's Razorpay balance. If the tenant's balance is insufficient, Razorpay may fail or queue the refund; the tenant gets a clear alert.
- Gateway fees are not returned by Razorpay. Whether the customer refund deducts them is a tenant policy setting and is shown in the policy text.
- Monthly bookings and memberships don't use this flow; they follow notice-period rules handled by staff (Phase 2 automates it).

### Flow 8 · Self check-in at the door (v0.7, C28)

Off by default; the Owner turns it on per location and uses the printed poster; the door screen is after launch (FR-TA-083, FR-TA-096b, CEO review 5, R5-C3). The checks are the same as at the desk (FR-TA-096a).

```mermaid
flowchart TD
    A[Customer arrives] --> B{How do they scan?}
    B -- Opens the desk pass --> C[Check in at the door<br/>camera inside the pass]
    B -- Phone camera --> D[Booking app check-in page<br/>/checkin/door token on the booking host]
    D --> E{Signed in?}
    E -- No --> F[Sign in with OTP<br/>or open the pass]
    E -- Yes --> G
    F --> G
    C --> G[Door code current?<br/>poster token not replaced]
    G -- No --> R1[Refused: ask at the desk]
    G -- Yes --> H{Booking here, confirmed,<br/>not checked in, inside window?}
    H -- No --> R2[Red result with the reason<br/>e.g. Check-in opens at 9:50]
    H -- Several --> I[Choose one or Check in all]
    I --> J
    H -- Yes --> J[Checked in<br/>method Self poster]
    J --> K[Today view shows it<br/>Manager can undo with a reason]
```
## Related

- Changes: [C16](../changes/C16-renewals-and-booking-ending-alerts.md), [C18](../changes/C18-validating-a-booking-at-the-desk-qr.md), [C28](../changes/C28-customers-check-themselves-in-by-scanning-a.md), [C31](../changes/C31-all-urls-on-scrimpifysoftware-com.md)
