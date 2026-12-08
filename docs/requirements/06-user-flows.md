# 06 · Key User Flows

> Cowos requirements pack · v0.7 draft · Diagrams are Mermaid (render on GitHub and in most Markdown viewers).

## Flow 1 · Owner sign-up → wizard → preview → publish

There is one path: the owner signs up self-serve on cowos.in, completes the onboarding wizard (Flow 1a), then runs the pre-publish checks, review and publish (Flow 1b). It is available from launch (Pricing Rule #9). The "Book a demo" form on cowos.in stays as a lead channel: requests go to Super Admin → Tenants → Demo requests, and SSPL follows up (CEO-A2). There is no plan picker or subscription checkout (D1, 28A). At launch the Owner has no plan or billing screens: SSPL agrees the plan with the Owner and activates the tenant in Super Admin (C27, FR-SA-060). Whether SSPL reviews the first publish depends on the `manual_verification_required` flag (C26).

### Flow 1a · Sign-up and onboarding wizard

```mermaid
flowchart TD
    A[Visitor on cowos.in<br/>ref code captured] --> B[Sign up: name, email, mobile,<br/>business, city, slug]
    B --> C{Email + mobile<br/>OTP verified?}
    C -- No --> B
    C -- Yes --> D[Tenant created: state = Trial<br/>trial length from Super Admin, 14 days by default<br/>edge_sync row added]
    D --> E{Goal?}
    E -- Full website + booking --> F[Business details + GSTIN]
    E -- Booking app only --> F2[Business details + GSTIN]
    F --> G[Location and hours]
    G --> I[Choose theme: previewed with<br/>own logo, photos, Sample spaces]
    I --> H[Branding: logo, colours, background,<br/>font pair, button shape, mode]
    H --> K
    F2 --> K[Inventory: products, units,<br/>prices, availability, add-ons<br/>Sample items removable in one click]
    K --> SM[Seat map: pick a template,<br/>paint desks, cabins, rooms,<br/>assign seats, publish map<br/>optional, can be done later]
    SM --> L[Policies: cancellation, refund,<br/>privacy, terms]
    L --> N[Payments: connect Razorpay<br/>MFA set up inline]
    N --> WA[Your web address: Cowos address preselected,<br/>or own domain with buy-from-a-registrar help<br/>optional, can be done later]
    WA --> P[To Flow 1b: pre-publish checks]
```

Key rules (sign-up and wizard):
- The wizard order follows 4A. Each step auto-saves; the home checklist shows what remains (FR-TA-002). Sample inventory is labelled "Sample"; pre-publish checks block publishing while any sample item remains (FR-TA-008).
- The owner does Razorpay KYC and OAuth, GSTIN/PAN, DNS changes, and accepts the ToS and DPA themselves. SSPL helps only through Owner-approved support grants (FR-SA-030, Pricing Rule #9).
- The seat map step (Pricing Rule #13, FR-TA-068) offers templates first and can be skipped; products without a map work as plain pools and unit lists. Painting desks and blocks creates the units, so owners who draw a map need not type units in the inventory step.
- Trial tenants can publish to the platform subdomain, marked `noindex`. In Trial nothing is billed and notifications need wallet balance from day one. A tenant becomes Active when a plan from the plan catalogue is chosen (Usage plans only when `usage_plan_enabled` is on, C23) and a payment method is recorded (Razorpay payment link details, or UPI Autopay / e-mandate up to ₹5,000); custom domains and indexing then unlock without waiting for the first arrears invoice (Pricing Rule #7, 28A). At launch SSPL does this in Super Admin once the Owner has agreed a plan (FR-SA-060); the Owner sees a status banner with "Contact Cowos" (FR-TA-184). From Phase 2 the Owner does it in the Tenant Admin (C27).
- If Razorpay KYC is pending, the owner can still publish with Book a tour, Request to Book and offline payment; Instant Book products show as "Request" until Razorpay is live (33A).

### Flow 1b · Pre-publish checks → review → publish

```mermaid
flowchart TD
    O[Live preview<br/>desktop / tablet / mobile<br/>test-mode payments] --> P[Pre-publish checks<br/>pass/fail list]
    P -- Fail --> Q[Fix links] --> O
    P -- Pass --> ST{Tenant state}
    ST -- Suspended --> SX[Your site is suspended.<br/>Contact SSPL support.]
    ST -- Trial, platform subdomain only, noindex --> S
    ST -- Active --> R{Domain choice}
    R -- Platform subdomain --> S{First publish?}
    R -- Own domain --> V[DNS instructions per registrar<br/>TXT verify + CNAMEs<br/>MFA inline if not done]
    V --> W[DNS poll every 5 min<br/>up to 72h]
    W -- Verified --> X[Certificate issued automatically]
    X --> S
    S -- Yes --> MV{manual_verification_required on,<br/>or manual review set for this tenant?}
    MV -- Yes --> Y[In review · typical under 4 working hours<br/>you can keep editing<br/>auto KYC checks + manual review]
    MV -- No --> AC{Business details complete and<br/>automated checks pass?<br/>GSTIN or PAN, phone, email, content scan}
    AC -- All pass --> Z
    AC -- A check fails or can't run --> Y
    Y -- Changes requested --> Q
    Y -- Approved --> Z
    S -- No --> Z[Building… usually under 2 min<br/>render to S3, switch live pointer<br/>with state check, edge_sync outbox]
    Z -- Render failed --> ZF[Retry; previous version stays live]
    Z --> AA[Live. Notify owner by email + WhatsApp<br/>share kit: links, QR poster, GBP tips]
```

Key rules (publish):
- Domain verification runs in the background. The tenant can publish on the platform subdomain while waiting.
- Manual verification (C26, FR-SA-010, FR-SA-010a, FR-SA-041a). With the flag **on** (the pack's assumption at launch, 13 OQ57), every first publish goes to SSPL's review queue. With it **off**, a tenant whose business details are complete (legal name, GSTIN or PAN, address, contact) and whose automated checks all pass goes live at once with no SSPL step. A check that fails or can't run (for example the GSTIN service is down) sends the tenant to the queue with the reason, whatever the flag says. SSPL can require manual review for one tenant [proposed], and can unpublish or suspend any live tenant (FR-SA-011). Turning the flag on or off is audited and doesn't move tenants already in the queue [proposed]. D12 applies whenever review happens: only the first publish is reviewed.
- Razorpay KYC pending doesn't block either branch: the tenant goes live with online payment off until KYC completes (33A).
- The live-pointer switch re-reads tenant state in the same transaction, so a publish that finishes after a suspension never puts the normal site back (CEO-A1). The edge learns of the switch only through the edge_sync outbox (R17).

## Flow 2 · Existing-website integration (booking app only)

The "I already have a website" goal choice is wizard step 1 (FR-TA-006).

```mermaid
flowchart TD
    A[Tenant chooses 'I already have a website'] --> B[Business, location, inventory,<br/>policies, payments]
    B --> C[Branding: logo + colours only<br/>to match existing site]
    C --> D[Preview booking app]
    D --> E{How to integrate?}
    E -- Subdomain link MVP --> F[Add CNAME book.theirdomain.com<br/>+ TXT verify]
    F --> G[Cert issued, book.theirdomain.com live]
    G --> H[Copy 'Book now' button HTML<br/>and per-product deep links<br/>into existing site]
    E -- Script widget Phase 2 --> I[Copy one script tag<br/>set allowed origins]
    I --> J[Floating button + inline buttons<br/>on existing site]
    J --> K[Browse in modal, login + payment<br/>open in full tab]
    E -- No domain change --> L[Use acme.cowos.in/book link]
    H --> M[Customer books on Cowos booking app<br/>'Back to website' link returns them]
    K --> M
    L --> M
```

## Flow 3 · Customer booking → payment → confirmation (Instant Book)

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant BA as Booking App (SPA)
    participant API as Cowos API
    participant DB as PostgreSQL
    participant RZ as Razorpay (tenant account)
    participant W as Worker / Notifications

    C->>BA: Open book.acmehub.in, pick Boardroom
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

The hold starts only after OTP, never before (2A). A UPI return or a reload opens `/book/checkout/{bookingRef}`, which needs the customer's session; without one the page asks for OTP and then shows the booking's state (R16).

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

## Flow 4 · Cancellation and refund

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

## Flow 5 · Metered billing and tenant states

Flow 5a shows the tenant states. Flow 5b shows how server usage becomes a monthly invoice. Flow 5c shows how each notification is counted and debited from the wallet. All of it runs from launch (Pricing Rules #3 to #8).

### Flow 5a · Tenant states: trial → active → unpaid server invoice → restriction → suspension → deletion

```mermaid
stateDiagram-v2
    [*] --> Trial: self-serve sign-up
    Trial --> Active: plan agreed and payment method recorded (SSPL in Super Admin at launch)
    Trial --> TrialEnded: day 15 with no plan
    TrialEnded --> Active: plan agreed and payment method recorded (SSPL at launch)
    TrialEnded --> Suspended: day 45
    Active --> PastDue: server invoice unpaid on due date
    PastDue --> Active: paid
    PastDue --> Restricted: day 8
    Restricted --> Active: paid
    Restricted --> Suspended: day 22
    Suspended --> Active: paid
    Suspended --> PendingDeletion: 90 days suspended
    Active --> Cancelled: owner closes account
    Cancelled --> Active: owner reopens
    Cancelled --> PendingDeletion: 90 days after period end
    PendingDeletion --> Deleted: purge job (tax records archived)
    Active --> SuspendedByAdmin: FR-SA-011 suspend (reason, audited)
    SuspendedByAdmin --> Active: Super Admin reinstates
    Deleted --> [*]
```

Key rules:
- Sign-up creates the tenant in Trial for 14 days. In Trial, server usage is not billed and notifications need wallet balance from day one. Choosing a plan and recording a payment method makes the tenant Active (Pricing Rule #7). At launch SSPL does this in Super Admin when the Owner has agreed a plan; from Phase 2 the Owner does it in the Tenant Admin, with the same rules (C27, FR-SA-060, FR-PL-062).
- With no plan by day 15 the tenant moves to TrialEnded: the site stays live, nothing is billed, and reminders go on days 15, 22, 29 and 40; on day 45 it is Suspended (BRD §7.3).
- The trial length, the TrialEnded reminder days, the suspension day, the invoice due period and the dunning stage days in this flow are the defaults; SSPL can change them in Super Admin without a code change (C23, FR-SA-042). A change applies to trials started and invoices issued after it [proposed].
- Server invoices are issued on the 1st for the previous calendar month (IST) and are due in 10 days. Unpaid invoices follow the BRD §7.3 schedule from launch: PastDue on the due date, Restricted at day 8, Suspended at day 22, then retention and deletion (Pricing Rules #5, #8).
- Super Admin suspends and reinstates manually with a reason (FR-SA-011); the other moves come from sign-up, activation, the trial-end job and dunning events.
- Every state change raises one TenantStateChanged event; the website switch for Restricted and Suspended goes through the data-refresh render in FR-PL-012 (R11, CEO-A1).

What each state allows:

| State | Website | Booking app: new bookings | Booking app: existing customers | Tenant admin | Notifications |
|-------|---------|--------------------------|-------------------------------|--------------|---------------|
| Trial | Live on platform subdomain (`noindex`) | Yes | Yes | Full (custom domain locked) + status banner with "Contact Cowos" | Day 10–14 reminders |
| TrialEnded (days 15–44) | Live on platform subdomain (`noindex`) | Yes | Yes | Full (custom domain locked) + status banner "Your trial has ended" | Days 15, 22, 29, 40 |
| Active | Live | Yes | Yes | Full | Monthly server invoice on the 1st, with a payment link |
| PastDue (days 0–7) | Live | Yes | Yes | Full + status banner with the payment link | Daily |
| Restricted (days 8–21) | Live; every Book CTA becomes "Call / WhatsApp to book", with no billing mention (10A) | **No**: booking app home shows the tenant's call/WhatsApp options | View, cancel, invoices | Read-only + status banner with the payment link, exports, booking management | Every 2 days |
| Suspended (day 22+) | Page in the tenant's theme with name, address, phone, WhatsApp, "Online booking is temporarily unavailable" and the badge (10A) | No | View bookings, download invoices | Status banner with the payment link, export, cancel only | Day 30, 60, 80 |
| Cancelled | Live until period end, then as Suspended | Until period end | Yes | Until period end, then export | Export reminders |
| SuspendedByAdmin | Suspended page in the tenant's theme, as Suspended (10A, CEO-A1) | No | No | Owner can see the reason and contact SSPL; publish blocked | Immediate |
| PendingDeletion → Deleted | Offline, DNS mapping removed | No | No | No | Final notice 7 days before purge |

### Flow 5b · Metering and monthly server invoice

```mermaid
flowchart TD
    A[CloudFront standard logs to S3<br/>website + booking-app hosts] --> B[Daily job: map host to tenant<br/>drop WAF-blocked and SSPL monitoring<br/>count 2xx/304 page views and /api/* calls<br/>per IST day]
    B --> D[(UsageDaily<br/>tenant, meter, date, units)]
    E[Daily storage snapshot<br/>GB of media and files per tenant] --> D
    D --> F[Daily estimate: rate month-to-date units<br/>with the rate card in force]
    F --> G[Super Admin at launch: units per meter,<br/>slab breakdown, This month so far<br/>Owner's Billing page from Phase 2]
    D --> H[1st of the month, IST: rating job<br/>sum last month's units per server meter<br/>leave out Trial days]
    RC[(Rate card version in force<br/>plan catalogue + slab table per meter)] --> F
    RC --> H
    H --> I[Usage plan: apply slabs telescopically, one line per server meter<br/>Fixed plan: one Fixed plan line, prorated only in first and last month<br/>no plan period for a billable day: hold + alert (R3-E1)<br/>GST added]
    I --> J[Invoice to Owner by email + WhatsApp<br/>with a Razorpay payment link<br/>due in 10 days]
    J --> K{Payment method}
    K -- Payment link --> L[Owner pays by Razorpay link]
    K -- UPI Autopay / e-mandate --> M[RBI pre-debit notice<br/>then charge, max ₹5,000]
    L --> N{Paid by due date?}
    M --> N
    N -- Yes --> O[Invoice paid · tenant stays Active]
    N -- No --> P[PastDue → dunning per Flow 5a]
```

Key rules (server billing):
- 1 request unit = 1,000 requests; 1 storage unit = 1 GB-month, the average of the month's daily snapshots (Pricing Rule #3).
- Slabs apply telescopically: units in slab 1 at the slab-1 price, the next units at the slab-2 price, and so on. Counts reset at the start of each calendar month (IST). A slab price can be ₹0 (Pricing Rule #4).
- The invoice uses the rate card version in force for the month the usage happened, never a later one (Pricing Rule #4).
- Usage records are kept so the daily units behind every invoice line can be shown: to SSPL in Super Admin at launch, and to the Owner on the Billing page from Phase 2 (FR-PL-068, C27). A Usage plan invoice shows units per meter and the slab breakdown; public pages never do (C24).
- At launch SSPL operates billing in Super Admin (FR-SA-060): it sets or switches the tenant's plan (from the 1st of the next month), activates the tenant, records how it pays, attaches offer codes (FR-SA-059) and marks offline payments. The rating, invoicing and dunning jobs run the same way as in Phase 2.
- CUR 2.0 is loaded only for SSPL's cost view (FR-SA-022); it is never used to bill tenants (Pricing Rule #10).

### Flow 5c · Notification wallet debit

```mermaid
flowchart TD
    A[Message to send<br/>OTP SMS, other SMS, WhatsApp or email] --> B[One transaction:<br/>count + 1 on the channel's MonthlyMeterCount<br/>price = slab price for the new count]
    B --> C{Balance minus price<br/>at or above the floor?}
    C -- Yes --> D[Debit wallet, write WalletTransaction<br/>commit count and debit together]
    D --> E[Send message]
    C -- No, SMS or WhatsApp notification --> F[Roll back · send by email instead]
    F --> B
    C -- No, OTP or email below −₹500 --> G[Open question: which messages stop]
    E --> H{WhatsApp failed?}
    H -- Yes --> I[SMS fallback: counted and debited<br/>on the other SMS meter]
    I --> B
    H -- No --> J[Done]
```

Key rules (wallet):
- Floors: ₹0 for SMS and WhatsApp notifications; −₹500 for OTPs and emails (the −₹500 floor is a Super Admin setting, FR-SA-042). What stops at the −₹500 floor is an open question (Pricing Rule #6).
- A WhatsApp message followed by its SMS fallback counts once on each meter (Pricing Rule #3).
- At launch the Owner tops up through a wallet top-up payment link that SSPL sends, or that the low-balance notice and the Tenant Admin status banner carry (FR-TA-184); a paid link credits the wallet automatically [proposed]. SSPL sees the month-to-date count and current slab per channel in Super Admin. The Owner's wallet page (FR-TA-180) is Phase 2 (C27). Minimum top-up ₹500 by default, a Super Admin setting (FR-SA-042).

### Flow 5d · Trial end and activation at launch (SSPL operates billing, C27)

```mermaid
flowchart TD
    A[Tenant in Trial] --> B[Daily reminders from day 10<br/>email + WhatsApp<br/>status banner: trial end date, Contact Cowos]
    B --> C{Owner agrees a plan<br/>with SSPL?}
    C -- Yes --> D[SSPL in Super Admin:<br/>choose a plan from the catalogue<br/>Usage plans only if usage_plan_enabled is on<br/>record payment method, attach offer code if any]
    D --> E[Tenant = Active, plan starts that day<br/>custom domain + indexing unlock<br/>email to Owner, action audited]
    C -- No, day 15 --> F[TrialEnded: site stays live, nothing billed<br/>banner: Your trial has ended<br/>reminders days 15, 22, 29, 40]
    F --> C
    F -- Day 45, still no plan --> G[Suspended, data kept<br/>agreeing a plan restores at once]
    G --> C
```

Key rules (activation at launch):
- The Tenant Admin has no plan, payment method, wallet or offer code screens at launch; they return in Phase 2 with the same rules (FR-TA-176, FR-TA-180, FR-TA-182, FR-TA-183; C27).
- Every action SSPL takes for a tenant is audited and confirmed to the Owner by email (R42).
- The days shown are the default settings (FR-SA-042).

## Flow 6 · Request to Book (event space)

```mermaid
sequenceDiagram
    actor C as Customer
    participant API as Cowos API
    actor T as Tenant staff
    C->>API: Submit request (date, time, attendees, notes)
    API->>API: Booking = Requested, tentative hold (not blocking by default)
    API->>T: Staff notification (WhatsApp + admin)
    alt Approved within SLA
        T->>API: Approve (optional price adjustment)
        API->>API: Booking = AwaitingPayment, slot blocked for 24h
        API->>C: Payment link (24h)
        C->>API: Pays
        API->>API: Booking = Confirmed, invoice
    else Declined
        T->>API: Decline with message
        API->>C: Declined + alternatives
    else SLA expired
        API->>C: Auto-declined, tenant contact shown
    end
```

## Flow 7 · Enquiries at launch, and leads from Phase 2

### Flow 7a · Enquiries at launch (C27)

```mermaid
flowchart LR
    A[Website contact form /<br/>Enquire product / Tour request] --> B[Enquiry saved<br/>in Tenant Admin Enquiries<br/>read-only list]
    B --> C[Owner told by email + WhatsApp<br/>platform message, not charged]
    C --> D[Owner calls or messages<br/>the person]
```

Key rules (enquiries):
- At launch there is no leads pipeline. Each enquiry is kept in the read-only Enquiries list, so nothing is lost if a message fails (FR-TA-184, 13 OQ58) [proposed].
- A tour request still sends the customer a confirmation with directions (US-7.2).
- Phase 2 turns enquiries into leads (Flow 7b).

### Flow 7b · Lead → tour → membership (sales-led cabins and dedicated desks) · Phase 2 (C27)

```mermaid
flowchart LR
    A[Website form / Enquire product /<br/>Tour booking / Walk-in / Phone] --> B[Lead: New]
    B --> C[Contacted<br/>WhatsApp/call from admin]
    C --> D[Tour scheduled<br/>reminder to lead + staff]
    D --> E[Tour done]
    E --> F[Proposal sent<br/>price, unit, start date, deposit]
    F --> G{Outcome}
    G -- Won --> H[Customer + company created<br/>monthly booking / membership<br/>deposit recorded<br/>first invoice + payment link]
    G -- Lost --> I[Lost reason captured<br/>price, location, size, competitor]
```

## Flow 8 · Self check-in at the door (v0.7, C28)

Off by default; the Owner turns it on per location and chooses a printed poster or a door screen (FR-TA-083, FR-TA-096b). The checks are the same as at the desk (FR-TA-096a).

```mermaid
flowchart TD
    A[Customer arrives] --> B{How do they scan?}
    B -- Opens the desk pass --> C[Check in at the door<br/>camera inside the pass]
    B -- Phone camera --> D[Booking app check-in page<br/>for this location]
    D --> E{Signed in?}
    E -- No --> F[Sign in with OTP<br/>or open the pass]
    E -- Yes --> G
    F --> G
    C --> G[Door code current?<br/>poster token not replaced<br/>screen code under 60 s]
    G -- No --> R1[Refused: ask at the desk]
    G -- Yes --> H{Booking here, confirmed,<br/>not checked in, inside window?}
    H -- No --> R2[Red result with the reason<br/>e.g. Check-in opens at 9:50]
    H -- Several --> I[Choose one or Check in all]
    I --> J
    H -- Yes --> J[Checked in<br/>method Self poster or Self door screen]
    J --> K[Today view shows it<br/>Manager can undo with a reason]
```
