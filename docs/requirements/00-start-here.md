# 00 · Start Here: Questions, Assumptions, and What I'd Change

> Cowos requirements pack · Version 0.7 (draft) · Owner: SSPL Product · Date: 2026-12-08

This pack has 13 deliverables (files `01` to `13`). Read this file first. It holds five things:

1. Clarifying questions, each with the assumption the rest of the pack uses if you don't answer.
2. Changes I recommend to the original brief, with the reasoning. Several are significant.
3. The decisions you need to make before engineering starts.
4. Pricing and billing (decided 2026-11-04).
5. The release phases.

v0.3 applies the product owner's revision of 2026-11-04 to the approved design doc `docs/designs/cowos-platform-v1.md`: metered slab pricing (Pricing and Billing Rules #1–#11), one app server for hosting (Rule #11), and no pilot programme. Design decisions 1A–33A and the engineering and CEO review decisions that the revision does not replace still stand.

v0.4 applies revision 2 of the same day: two pricing plans, Fixed and Usage (Pricing Rule #12), and grid seat maps that owners build and customers pick seats from, at launch (Rule #13, change C13). It adds a build plan for a small team using Claude Code (14), with a launch target of week 20 [estimated]. Revision 2 was reviewed on 2026-11-05 (CEO review 3, eng review 5, Design Review 3 in the design doc).

v0.5 (2026-11-11) adds five requested changes, C15 to C19 in section 2: floors with an uploaded floor plan to trace over and prices by seat type; renewals and "booking ending" alerts; a tenant-managed amenity list; check-in by QR or code inside a configurable window; and SSPL offer codes that make Cowos free for the first 3 to 5 tenants. They were reviewed on 2026-11-11 (CEO review 4, eng review 6, Design Review 4 in the design doc), and the build plan was re-estimated for them on 2026-11-30 (14 §4a). Decided 2026-11-11: Cowos launches only when all the features are complete, so all five are launch scope and the launch date follows the re-estimated build plan: week 23 [estimated], up from week 20 (13 OQ42, owner to confirm).

v0.6 (2026-12-07) adds three requested changes, C20 to C22 in section 2. First, owners can change any part of their brand at any time after the site is built, the background colour and logo included, and one publish updates the website and the booking app together. Second, owners add photos of each seat, cabin and room in the seat map builder, and customers see those photos before they pick. Third, five structural website themes, each made for one kind of coworking business, ship at launch; the booking app keeps one structure for every tenant and takes only the tenant's branding, and themes are packages, so more can be added later. The product owner decided two points on 2026-12-07: all 5 themes are launch scope (13 D18), and the brand font pair applies to the booking app too (13 D19). v0.6 has not been through CEO, eng or design review yet (13 OQ53). It adds about 7 developer-weeks and moves launch from week 23 to week 25 [estimated] (14 §4b; 13 OQ50, owner to confirm).

---

## 1. Clarifying questions and default assumptions

| # | Question | Assumption used in this pack (if you don't answer) |
|---|----------|------------------------------------------------------|
| Q1 | Who is the beachhead customer? Metro operators (Bengaluru, Hyderabad, Pune) or Tier-2/3 spaces? | Small and mid-size independent spaces (1–3 locations, 20–300 seats) in Tier-1 and Tier-2 Indian cities. Price sensitive, run on WhatsApp + Excel today. Beachhead: independent 1–3 location spaces in one city with a meaningful share of bookings from aggregators. Hyderabad was suggested; the city is not confirmed (13 OQ16). |
| Q2 | Is the product India-only for v1? | Yes. INR, GST, Indian phone numbers, IST, Razorpay, DLT-registered SMS. Data designed so currency, tax and timezone are per tenant, so other markets can be added later. |
| Q3 | Is "Powered by SSPL" the final badge text? Customers will not know who SSPL is. | Badge reads **"Powered by Cowos"** (optionally "Cowos by SSPL") and links to the Cowos marketing site with a referral code. See Change C6. |
| Q4 | Does SSPL want to be in the money flow for customer bookings? | No. Customer money goes straight to the tenant's own payment gateway account. SSPL never holds customer funds. See Change C4. |
| Q5 | What does "charge only for server cost" mean commercially? Is SSPL willing to run at zero margin? | **Answered (D1, revised 2026-11-04, revision 2).** Each tenant chooses two pricing plans the owner chooses between: a **Fixed plan** (one flat monthly fee, unlimited server usage that is not metered for billing, and messages included up to a monthly fair-use allowance per channel) and a **Usage plan** (no monthly fee; server usage and messages metered and priced in slabs like an electricity bill). Both plans include every feature. SSPL sets the prices, so they may include a margin (Premise 5). Cowos takes **0% commission on bookings**: it never takes a share of the tenant's booking revenue. What the tenant charges its own customers (prices, discounts, promo codes, fees) is the tenant's decision, not Cowos's. See Change C1. |
| Q6 | How many tenants do you expect in year 1 and year 3? | 50–150 tenants in year 1, 500–1,500 by year 3. Average 15,000 customer-facing page views and 300 bookings per tenant per month. |
| Q7 | Do tenants have multiple locations (centres)? | Data model supports many locations per tenant from day 1. The MVP admin UI is tuned for 1 location; multi-location UI lands in Phase 2. |
| Q8 | Should private cabins and dedicated desks be instantly bookable online? | No, not by default. These are sales-led deals (tour, quote, agreement, deposit). Cowos supports per-product **booking modes**: Instant Book, Request to Book, and Enquire / Book a Tour. See Change C7. |
| Q9 | Are customers' accounts shared across tenants? (One login for all Cowos-powered spaces?) | No. Each customer account belongs to one tenant. This keeps the white-label promise and makes the tenant the clear data owner under the DPDP Act. |
| Q10 | Do you need native mobile apps in v1? | No. Responsive web in Phase 1, installable PWA in Phase 2. Per-tenant native apps are not recommended (see Change C9). |
| Q11 | Is the Super Admin "publishing approval" a manual review of every publish? | Only the tenant's **first** publish (plus any custom-domain change) needs SSPL approval, after a KYC check. Later republishes go live immediately and are audited. See Change C8. |
| Q12 | What team will build this, and what is the target MVP date? | 2 backend (.NET), 2 frontend (React), 1 full-stack/DevOps, 1 QA, 1 designer (part-time), 1 PM. MVP in ~5–6 months. |
| Q13 | Do you have the domains? | SSPL owns or will buy `cowos.in` (marketing and tenant sites) and a **separate** admin domain for Tenant Admin and Super Admin `cowosadmin.in`. See Changes C5 and C29 (decided 2026-12-08). |
| Q14 | Language support? | English only in Phase 1. Content model stores text so Telugu/Hindi can be added in Phase 3. |
| Q15 | Is a free trial allowed? | Yes, for every new tenant from launch (Pricing Rule #7). 14-day trial, no card needed, publish allowed on a platform subdomain only, with a "Trial" ribbon in admin (not on the public site). Server usage is not billed during the trial; notifications need wallet balance from day one. |
| Q16 | Who handles customer support for end customers (members)? | The tenant. SSPL supports tenants only. The booking app shows the tenant's contact details, never SSPL's. |

---

## 2. Changes I recommend to the brief

Each change lists the original idea, the problem, and the better alternative. All later documents assume these changes. If you reject one, the affected sections are listed so you know what to rework.

### C1. Pricing: a Fixed plan or a Usage plan (metered server usage and notifications in slabs) + 0% commission (decided, D1)

**Original:** Charge tenants only for their EC2 cost, shown with a transparent cost breakdown.

**v0.1 recommendation (superseded):** flat monthly plans, because a pass-through charge of ₹100–₹400 per tenant per month cannot fund support, development or sales. One EC2 per tenant was rejected as too expensive (C2).

**Decision (D1, product owner, 2026-11-02, revised 2026-11-04 and again the same day in revision 2; Premise 5):** each tenant chooses two pricing plans the owner chooses between: a **Fixed plan** (one flat monthly fee, unlimited server usage that is not metered for billing, and messages included up to a monthly fair-use allowance per channel) and a **Usage plan** (no monthly fee; server usage and messages metered and priced in slabs like an electricity bill). There are no feature tiers, plan limits or commission: every tenant gets every feature on either plan (Pricing Rule #2). SSPL sets the prices, so they may include a margin. The 2026-11-02 version (an equal share of the AWS bill plus messaging at cost) is replaced.

How the charge works (Pricing Rules #3–#7, #10, #12; full rules in BRD §7):
- **Plans (Rule #12; amended in v0.7 by C23 and C27: SSPL configures the plans in a catalogue, Usage plans only when their flag is on, and at launch SSPL makes the choice for the Owner):** the Owner chooses Fixed or Usage when the tenant becomes Active, and can switch at any time with effect from the 1st of the next month. **Fixed:** one flat monthly fee set by SSPL on the rate card; server usage unlimited and not billed; messages included up to a monthly allowance per channel, then paid from the wallet; the fee is billed in arrears on the monthly invoice, prorated by day only in the first and last month. **Usage:** no fee; the meters and slabs below apply.
- **Meters (Rule #3):** server request units (1 unit = 1,000 page views and API calls on the tenant's website and booking-app hosts, read from CloudFront logs: page views are HTML document requests, API calls are `/api/*` requests; only 2xx and 304 responses count; static files, WAF-blocked requests, SSPL monitoring and Tenant Admin, Super Admin and support traffic are not counted; C2-A1, R21, R22); server storage units (1 unit = 1 GB-month of the tenant's media and files, averaged from daily snapshots); notification units (1 unit = 1 message, metered separately for OTP SMS, other SMS, WhatsApp and email).
- **Slabs (Rule #4):** every meter has its own slab table, applied telescopically. SSPL sets slab boundaries and prices in a Super Admin rate card. A slab price can be ₹0 (a free allowance). Each rate card version takes effect on the 1st of a month. Counts reset at the start of each calendar month in IST.
- **Server invoice (Rule #5):** monthly in arrears, issued on the 1st for the previous month: a Fixed plan line, or (Usage plan) one line per server meter with units and slab breakdown; plus GST; due in 10 days. Paid by Razorpay payment link, or by optional UPI Autopay or e-mandate (₹5,000 per-tenant maximum, RBI pre-debit notice).
- **Notifications (Rule #6):** prepaid wallet. Each message is debited at its channel's slab price for the month-to-date count, in one atomic step with the count (eng R4).
- **Trial (Rule #7):** 14 days; no plan fee and server usage is not billed; notifications need wallet balance.
- **Transparency:** the pricing page shows the current rate card (28A, Rule #5). The billing page shows units per meter, the slab breakdown and a daily month-to-date estimate. The wallet page shows the month-to-date count and current slab per channel.
- **SSPL cost view (Rule #10):** SSPL loads AWS Data Exports (CUR 2.0) from production only to compare its actual AWS and messaging-provider cost with billed revenue each month. CUR is not used to bill tenants.
- **Prices:** the product owner configures the Fixed plan fee and message allowances (13 OQ35) and the slab boundaries and prices (13 OQ21) in the rate card before launch.
- **Timing:** metering, the rate card, server invoices and the wallet ship at launch (P1). Every tenant pays from the end of its trial.

**What "0% commission" means (and doesn't mean):**
- It is a promise from **Cowos to the tenant**: Cowos takes no percentage or per-booking fee from the tenant's booking revenue. The tenant's only charges from Cowos are its plan: the Fixed plan fee (plus wallet messages above the allowance), or its metered server usage and notifications on the Usage plan.
- It says **nothing about what the tenant charges its customers.** Prices, member rates, promo codes, discounts, convenience fees, deposits and whether to pass gateway fees on to customers are all set by the tenant in the Tenant Admin. Cowos never adds its own fee to a customer's bill.
- Payment gateway charges (Razorpay's MDR) are between the tenant and Razorpay. Cowos doesn't mark them up.

**Revenue:** SSPL's revenue is the Fixed plan fees (predictable) plus metered charges from Usage plan tenants and wallet messages, at the prices it sets. The earlier accepted risk that cost-only charges can't fund SSPL (13 R1) no longer applies. Goal G3 compares billed revenue with SSPL's production AWS and messaging-provider cost (CEO-A5, Rule #10).

Affects: 01 Vision, 03 BRD §7, 04 SRS (FR-MW-002/003/004, FR-PL-060/061/062, FR-TA-175/176, FR-SA-020/021), 08 Architecture, 09 Data model, 12 Release plan, 13 Decisions.

### C2. Hosting: one EC2 per tenant → shared multi-tenant platform on one app server (hybrid later) (decided, D2)

**Original:** One EC2 instance per tenant.

**Problem:** Fine for 5 tenants, painful at 50, unworkable at 500. Every deploy, OS patch, .NET security update, certificate, log pipeline and backup is multiplied by the tenant count. Most tenants sit at <2% CPU, so you pay for idle servers.

Comparison (rough ap-south-1 Mumbai on-demand figures, Oct 2026; validate with the AWS Pricing Calculator):

| Factor | A. EC2 per tenant (silo) | B. Shared multi-tenant (pool) | C. Hybrid (pool default, silo for large) |
|--------|--------------------------|-------------------------------|------------------------------------------|
| Infra cost per small tenant / month | ~₹2,500–₹4,000 (t4g.small + EBS + public IPv4 + DB + backups + logs) | ~₹100–₹400 at 200+ tenants (shared app server + managed PostgreSQL + CloudFront) | Pool tenants pay metered usage (D1); how a silo cell is charged is open (13 OQ20) |
| Fixed base cost | Low at start, grows linearly | ~₹25,000–₹45,000/month base regardless of tenant count | Same as B, plus each silo stack |
| Scalability | Per tenant, manual or per-tenant ASG | One app server, resized as load grows; tenant websites scale on CloudFront (Rule #11) | Both |
| Isolation | Strong (separate VM and DB) | Logical: TenantId + PostgreSQL Row-Level Security + per-tenant encryption context | Strong for silo tenants, logical for the rest |
| Security | Smaller blast radius, but 500 servers to patch means patch lag, which is its own risk | One hardened server, patched once; needs strict tenant-isolation tests | Same as B plus silo |
| Availability | One tenant's server fails alone | The app server is a single point of failure for admin and booking; tenant websites stay up on CloudFront (Rule #11) | Same as B for pool tenants |
| Deployment | N deploys per release; version drift across tenants | One deploy per release on the app server; whether a few minutes of downtime per deploy is acceptable is open (13 OQ25) | One pool deploy + silo deploy wave |
| Operations | Heavy: N sets of monitoring, backups, certs | Light: one set, per-tenant dashboards by tag | Medium |
| Noisy neighbour risk | None | Exists; mitigated by rate limits per tenant, static sites on CDN | Large tenants move to silo |
| Time to onboard a tenant | Minutes to provision (Terraform per tenant) | Seconds (a database row) | Seconds; silo on request |

The cost figures in column B were estimated for the v0.2 container design. Re-check them with the AWS Pricing Calculator for one app server.

**Decision for v1 (D2, product owner, 2026-11-04; Rule #11): B (shared multi-tenant) on one app server, architected so C is possible later.** Concretely:
- Tenant websites are **pre-rendered static files** on S3 + CloudFront at publish time. They cost almost nothing to serve and stay up even if the app server is down.
- The booking app is **one React build** served to every tenant host, styled at runtime from the tenant's theme.
- One app server (EC2) runs every tenant's ASP.NET Core API (modular monolith), the admin portals, the booking app, the background worker and the site renderer. It has automatic instance recovery, an infrastructure-as-code rebuild path and health alarms.
- Managed PostgreSQL (RDS) with backups and point-in-time recovery, shared schema with `tenant_id` and Row-Level Security.
- The availability target for the app server is open (13 OQ25).
- A tenant catalog maps each tenant to a "cell" (database + compute). In v1 every tenant is in cell `pool-1`. In Phase 3, a Dedicated tenant gets its own cell with no code change.

Affects: 07 NFR, 08 Architecture, 12 Release plan.

### C3. Tenant websites must be server-rendered or pre-rendered, not a client-side SPA

**Original:** React frontend (implied single-page app for everything).

**Problem:** Tenant websites live or die on Google ranking for "coworking space in Madhapur". A client-rendered React SPA ships an empty HTML shell, ranks poorly, and has slow first paint on mid-range Android phones.

**Better:** Keep React and TypeScript, but render the tenant **website** to static HTML at publish time (React server-side rendering in a Node build worker, output uploaded to S3). The **booking app** stays an SPA because it is behind interactions and doesn't need ranking (its landing page gets pre-rendered meta tags). The admin portals stay SPAs.

Note: this adds a small Node.js renderer service next to the .NET backend. That's unavoidable with React on the server and is a normal pattern.

Affects: 07 NFR (SEO), 08 Architecture.

### C4. Payments: Razorpay Route (split settlement) → tenant's own Razorpay account via OAuth

**Original question:** Tenant's own keys, or Razorpay Route for split settlements?

**Problem with Route:** Route is built for marketplaces that collect money and split it. With 0% commission there is nothing to split. Using Route puts SSPL in the money flow: SSPL becomes responsible for refunds, chargebacks, disputes and settlement reconciliation for every tenant, and needs linked-account KYC for each tenant. That brings regulatory and operational load with no benefit.

**Problem with pasting API keys:** Works, but tenants paste secrets into a form (support burden, leaked keys, keys rotate and break silently).

**Better:**
1. **Primary: Razorpay Partner OAuth ("Connect with Razorpay").** Cowos registers as a Razorpay Technology Partner. The tenant clicks "Connect Razorpay", logs into their own Razorpay account, approves access. Cowos gets a scoped token to create orders and refunds on the tenant's account. Money settles directly to the tenant's bank. The tenant's Razorpay KYC covers the merchant.
2. **Fallback: API key + secret**, stored encrypted with AWS KMS, for tenants whose account can't use OAuth.
3. **Offline payments:** front desk can record cash, bank transfer or UPI received outside the gateway. Monthly members in India often pay this way. Without it, tenants keep a second spreadsheet and churn.
4. **Phase 2:** add a second gateway (Cashfree or PhonePe PG) behind the same `IPaymentGateway` interface.

Cowos uses Razorpay Checkout (hosted/modal). Card data never touches Cowos servers, so PCI-DSS scope stays at SAQ-A level.

SSPL's own platform billing (tenant pays its server invoice and tops up its notification wallet) uses SSPL's own Razorpay account: a payment link per monthly server invoice, or optional UPI Autopay / e-mandate with a ₹5,000 per-tenant maximum and the RBI pre-debit notice (Pricing Rule #5). It ships at launch (P1).

Affects: 04 SRS (FR-TA-PAY, FR-BA-PAY), 08 Architecture, 11 Integrations.

### C5. Domain structure: fix the wildcard certificate trap and isolate tenant sites from the admin domain

**Original:** `<tenant>.cowos.in` for website, `booking.<tenant>.cowos.in` for booking.

**Problems:**
- A wildcard certificate `*.cowos.in` covers one level only. `booking.acme.cowos.in` is two levels deep, so every tenant needs its own certificate. That is avoidable.
- If tenant sites (which display tenant-supplied content) share the parent domain with the admin portal (`app.cowos.in`), a compromised or malicious tenant page can set cookies for `.cowos.in` (cookie tossing) and attack admin sessions. GitHub serves user pages from `github.io` instead of `github.com` for this reason.

> **Amended 2026-12-08 (C29, D4 decided):** tenant sites moved to `<slug>.cowos.in` with the booking app at `/book`, and Tenant Admin and Super Admin moved to a separate admin domain, `cowosadmin.in`. The table below is the v0.1 recommendation, kept for the record.

**Better:**

| Surface | Platform domain (no custom domain) | Tenant's own domain |
|---------|-------------------------------------|---------------------|
| Cowos marketing | `cowos.in` | n/a |
| Tenant Admin Portal | `app.cowos.in` | n/a (white-label admin is Phase 3) |
| Super Admin Portal | `ops.cowos.in` (SSO + IP allowlist) | n/a |
| Tenant website | `acme.cowos.site` | `www.acmecowork.com` (apex redirects to www) |
| Tenant booking app | `acme.cowos.site/book` | `book.acmecowork.com` (CNAME), or `www.acmecowork.com/book` |
| API | Same origin as the page: `/api/*` routed by CloudFront | Same origin: `/api/*` |

- One wildcard certificate `*.cowos.site` covers every tenant that has no domain.
- Path-based `/book` on the platform domain means one hostname, one cert, one cookie scope, and the booking app inherits the website's SEO authority.
- On a custom domain, the tenant chooses `book.<domain>` (matches the Directoo pattern and works best for tenants who keep their existing website) or `/book` on the same host.
- Apply to add `cowos.site` to the Public Suffix List so browsers treat each tenant subdomain as a separate site for cookies.

**Apex domain trap (India specific):** Most Indian tenants buy domains from GoDaddy, Hostinger or BigRock, whose DNS does not support CNAME/ALIAS at the apex (`acmecowork.com`). CloudFront has no fixed IP by default. Recommended handling: the site runs on `www`, and the tenant sets up the registrar's free "domain forwarding" from apex to `www` (we show step-by-step guides per registrar). Option for later: offer static anycast IPs for apex A records (CloudFront Anycast Static IPs or Global Accelerator) if demand justifies the cost. There are no paid tiers to reserve it for (D1).

Affects: 06 Flows, 08 Architecture, 09 Data model (Domain).

### C6. Badge: "Powered by SSPL" → "Powered by Cowos"

A badge is a growth channel (every tenant site advertises the product). Visitors searching "SSPL" will find nothing useful, and SSPL is a generic acronym shared by other companies. Use "Powered by Cowos", link to `cowos.in/?ref=<tenant-slug>` for attribution, and keep "a product of SSPL" on the Cowos marketing site. The badge is mandatory for every tenant in v1. Make it small, accessible, theme-aware, and not removable through custom CSS (rendered by the platform, checked at publish).

### C7. Booking modes: not everything should be "Book and pay now"

Generic booking software assumes every product is bought instantly. Coworking is different:

| Product | How it actually sells | Default Cowos booking mode |
|---------|----------------------|----------------------------|
| Day pass / hot desk (day) | Impulse, same day | Instant Book + pay |
| Meeting room (hourly) | Planned, often by members | Instant Book + pay, or use member credits |
| Event space | Needs approval, custom setup | Request to Book (tenant approves, then customer pays) |
| Dedicated desk (monthly) | Tour, then commit | Enquire / Book a Tour, or Request to Book |
| Private cabin (monthly) | Tour, quote, agreement, deposit | Enquire / Book a Tour (lead goes to CRM) |
| Virtual office | KYC documents, agreement | Apply online + upload KYC, tenant approves, then pay |

"Book a Tour" is the single highest-value call to action on a coworking website. The MVP includes lead capture and a simple lead pipeline because most of a tenant's revenue (cabins, dedicated desks) comes through it, even though it isn't instant booking.

### C8. Publishing approvals: approve the tenant once, not every publish

Manual review of every publish creates a queue that SSPL staff must clear 7 days a week, and tenants will hate waiting to fix a typo. Instead:
- **First publish:** KYC check (GSTIN or PAN validation, phone/email verified, payment gateway connected) plus a quick manual review by SSPL support (target under 4 working hours). This blocks fake "coworking" sites that collect payments.
- **Later publishes:** live immediately, with automated checks (badge present, no blocked words/links, images scanned) and a full audit trail. Super Admin can unpublish at any time.
- **Custom domain change:** re-verified automatically through DNS; no manual approval.

### C9. Mobile: PWA, not per-tenant native apps

Per-tenant native apps mean one Apple Developer and one Google Play listing per tenant, store review for each release, and Apple's guideline 4.2.6 rejects apps generated from a template. Recommended path: responsive web (Phase 1), installable PWA with push notifications (Phase 2; iOS supports web push for home-screen apps since iOS 16.4). Revisit a single "Cowos Member" native app (one app, tenant chosen at login) only if PWA engagement data shows the need.

### C10. Embedding in an existing website: subdomain link first, widget second, no raw iframes for checkout

| Option | How | Pros | Cons | Verdict |
|--------|-----|------|------|---------|
| 1. Subdomain link | Tenant points `book.theirdomain.com` (CNAME) to Cowos; adds "Book now" buttons linking to it | Works with any site builder (Wix, WordPress, static), full-page UX, payments and login work, no cookie issues | Visitor leaves the main site (same domain, so it feels native) | **MVP, recommended default** |
| 2. Script snippet (floating button + modal) | `<script src="https://cdn.cowos.in/widget.js" data-tenant="acme">` adds a "Book a space" button and opens a modal | Feels integrated, quick install, good conversion | Third-party iframe: Safari and Chrome partitioning block login cookies; UPI intent links can fail inside iframes on mobile | **Phase 2**, with checkout and login opening in a full page or popup, not inside the iframe |
| 3. Raw iframe embed | Tenant pastes an `<iframe>` | Simple | Height/responsiveness issues, same cookie and payment problems, poor accessibility | Not offered (the snippet in option 2 handles resizing) |
| 4. Web component in host DOM | Render booking UI inside their page | Seamless look | CSS conflicts with host site, larger security surface, hard to support | Not recommended |
| 5. WordPress plugin | Shortcode/block that renders the widget | Large share of existing Indian SMB sites are WordPress | Plugin maintenance and review | Phase 3 |

### C11. Things missing from the brief that coworking tenants will ask for in week one

These are added to the requirements:
- **Customer companies (B2B):** a company account with multiple team members, one GSTIN, consolidated monthly invoice. Corporates need the GSTIN on the invoice to claim input tax credit. Without it they won't pay through the app.
- **Memberships with credits:** e.g. "Dedicated Desk ₹7,000/month includes 5 meeting room hours". Credits are consumed by bookings.
- **Security deposits** for monthly plans (recorded, refundable).
- **Check-in** (QR code or front-desk tap) for day passes and meeting rooms, plus no-show marking.
- **Lead and tour pipeline** (see C7).
- **Holidays and blackout dates** per location.
- **Offline payment recording** (see C4).
- **Credit notes** for refunds after an invoice is issued (GST requires it; a deleted or edited invoice is not compliant).
- **Customer GSTIN validation** and correct place of supply. For services tied to immovable property, the place of supply is the property's location, so most invoices are CGST + SGST. Confirm with a tax advisor.
- **Exports** (bookings, customers, invoices to CSV/Excel) because accountants will ask.

### C12. Things in the brief that are expensive for the value, moved later

| Item | Why it's expensive | Where it goes |
|------|-------------------|---------------|
| Free-form floor-plan canvas (drag, rotate and resize desks anywhere) | Months of work, and hard for owners to use | Not planned. Replaced in v0.4 by the grid seat map at launch (C13, Rule #13) |
| Two-way Google/Outlook calendar sync | OAuth per user, webhook channels, conflict resolution | MVP: `.ics` attachment + "Add to Google Calendar" link. Phase 3: one-way push for meeting rooms |
| Free-form drag-and-drop builder | See section 4 of the BRD; large build and support cost | Not planned; section-based builder instead |
| Per-tenant WhatsApp Business numbers | Meta Business verification for each tenant | MVP: platform WhatsApp number with tenant name in approved templates. Phase 2: tenant's own number through embedded signup |
| GST e-invoicing (IRN) | GSP integration and per-tenant credentials | Phase 3 (needed by tenants over the e-invoice turnover threshold) |

### C13. Seat maps: owners draw their space, customers pick a seat like a movie ticket (decided, revision 2)

**Original:** "floor layout (optional)" in inventory and "select seat/room" in the booking app.

**v0.1–v0.3 position (superseded):** a list of units at launch, with "upload a floor image and drop pins" in Phase 2 (old FR-TA-068).

**Decision (product owner, 2026-11-04, revision 2; Pricing Rule #13):** every coworking space has a different shape and seating, and describing it is the hardest setup step for an owner. At launch, owners build a **grid seat map** per floor or zone in the Tenant Admin: start from a template (Rows of desks, Pods of 4, Cabins along a wall, Meeting room + desks, Blank) or a rows × columns grid, then tap or drag to paint Desk, Cabin, Meeting room, Aisle, Wall, Entrance and Label cells. Seats get labels automatically (A1, A2...). Painting creates the bookable units. Customers then choose a seat on the map in the booking app (free green, booked grey, out of service hatched, their pick gold), or keep the one-tap "Any available seat". A list view gives the same choice to keyboard and screen-reader users. The full design is "Seat maps (revision 2)" in the design doc.

Why a grid and not a free canvas or floor photo: a grid works on a phone, an owner can finish it in minutes, the same grid renders fast for customers, and seat-level availability is simple to compute. A floor photo behind the grid is a possible later option.

**Cost:** about 4 weeks of frontend and backend work in the full-team plan (12 §3); a 2-week slice for two developers in the small-team build plan (14, weeks 8–9).

Affects: 03 BRD §5, 04 SRS (FR-TA-068, FR-TA-068a–e, FR-TA-063, FR-TA-091, FR-BA-013, FR-BA-017, FR-BA-019), 05 stories (US-4.6–US-4.8), 06 flows, 07 NFR (accessibility of the map), 09 data model (SeatMap, seat fields on ProductUnit), 10 API, 12 release plan, 13 OQ36.

### C14. Conversational assistants: chat that fills the form, one per app (after launch; added 2026-11-11)

**Request (product owner, 2026-11-11):** every form should have two ways in. The form stays as it is. A chat assistant collects the same details in conversation, then opens the real form with them filled in; the person reviews, edits and submits there. Each app has its own assistant for its own forms (the marketing site for sign-up and onboarding, the booking app for bookings, and so on), not one shared assistant.

**Status:** recorded as a requirement to be introduced after launch, on a date not yet set (13 OQ37). It is not in the build plan (14) and has not been reviewed. Who pays for the AI usage (13 OQ38), the exact forms per app (OQ39) and the privacy questions (OQ40, OQ41) are open.

Affects: 04 SRS §9 (FR-AI-001 to FR-AI-019), 05 stories (E14), 12 release plan §2, 13 (R32, R33, OQ37–OQ41).

### C15. Layout: floors, an uploaded floor plan to trace over, and prices by seat type (added 2026-11-11, v0.5)

**Request (2026-11-11):** every coworking space has its own layout and floors. The tenant gives the number of floors and uploads a layout plan per floor, the layout grid in the booking app and Tenant Admin comes from it, and the tenant sets prices for seats and rooms the way cinemas price seat categories.

**What the pack now says:**
- **Floors and plans.** The tenant sets the number of floors per location, names each one and uploads one plan per floor (FR-TA-068g). A floor with no plan still starts from a template.
- **Trace over the plan.** The plan shows behind the grid in the builder. The tenant sizes the grid so one cell covers one desk, lines the plan up and paints desks, cabins and rooms over it (FR-TA-068h). The bookable map is still the grid (C13); the plan is a guide. Customers see the drawn map with the floor's real outline, not the uploaded picture.
- **Seat types.** The tenant defines seat types such as Open desk, Partition desk and Cubicle, each with a shape (no partition, 1 side, 2 sides, cubicle) that draws on the seat's cell (FR-TA-068i).
- **Prices.** Cinemas price a category of seats, not each seat. Cowos does the same: a price per seat type for each duration, and a price per cabin or meeting-room unit (FR-TA-068j). The booking app shows the prices in the legend and a tab per floor (FR-BA-013a).
- **Editing later.** The tenant can edit the map or replace the plan picture at any time; the live map changes only on publish, and seats with future bookings are protected as before (FR-TA-068k).
- **Automatic suggestion.** Cowos proposing seats from the picture is recorded but not scheduled, because its accuracy on real plans is untested (FR-TA-068l, 13 OQ43).

This replaces two earlier positions: the design doc's "not in this version: a floor-plan photo behind the grid", and the Phase 3 row "floor photo behind the seat map grid".

Affects: 04 SRS (FR-TA-068g to FR-TA-068l, FR-BA-013a), 05 stories (US-4.10, US-4.11, US-6.5), 09 data model, 12 release plan §2, 13 (R34, OQ43–OQ45), design doc "Seat maps".

### C16. Renewals and "booking ending" alerts (added 2026-11-11, v0.5)

**Request (2026-11-11):** add renewal, cancellation and reschedule to the booking app. A customer who booked a cabin for a month should be told the booking is ending on a date and asked to renew, and the same for hourly and daily bookings.

**What the pack now says:** cancellation and reschedule were already in the pack at launch (FR-BA-031, FR-BA-032, FR-TA-080, FR-TA-094, FR-TA-095) and are unchanged. New in v0.5:
- **Ending alerts** for every duration, on timings the tenant can change (defaults: monthly 7 and 2 days before the end, weekly 2 days, daily 3 hours, hourly 15 minutes) (FR-BA-039, FR-TA-084).
- **Renew or extend** from the alert or the booking detail: the same seat or unit when it is free, at the current price, paid through the normal checkout (FR-BA-038). For weekly and monthly bookings the seat or unit is held for the current customer until a deadline the tenant sets, default 2 days before the end (decided in CEO review 4). Staff can do the same for a customer (FR-TA-095a).

Not the same as memberships (Phase 2, FR-TA-151 to FR-TA-154), which bill a plan automatically each cycle. A renewal here is a new booking the customer chooses to make.

Affects: 04 SRS (FR-BA-038, FR-BA-039, FR-TA-084, FR-TA-095a), 05 stories (US-8.5, US-8.6), 09 data model, 13 (OQ46).

### C17. Amenities the tenant configures (added 2026-11-11, v0.5)

**Request (2026-11-11):** show features such as pantry, Wi-Fi, fridge, coffee and oven in the booking app; the tenant configures them in the Tenant Admin.

**What the pack now says:** the pack already had amenities on locations and products (FR-TA-060, FR-TA-061) and on the product page (FR-BA-011), but no screen to manage the list. v0.5 adds an amenity list per location with a starter set and the tenant's own entries (FR-TA-072), and shows it on the booking app home and product pages (FR-BA-047).

Affects: 04 SRS (FR-TA-072, FR-BA-047), 05 stories (US-4.12), 09 data model.

### C18. Validating a booking at the desk: QR or code, inside a check-in window (added 2026-11-11, v0.5)

**Request (2026-11-11):** the customer has a QR and an OTP in the booking app, and the tenant validates it in the Tenant Admin. The customer can validate only 5 or 10 minutes before the booking time; the time is configurable in the Tenant Admin.

**What the pack now says:** QR check-in was already in the pack (FR-TA-096, FR-BA-037). New in v0.5:
- **A 6-digit check-in code** on the pass, typed by staff when scanning isn't possible (FR-BA-046, FR-TA-096a).
- **A check-in window** the tenant sets per location: check-in opens N minutes before the start (default 10). Earlier attempts are refused with the time it opens (FR-TA-083).
- **A manual override** for an Owner or Manager, with a reason, for customers who arrive early (FR-TA-096a).

Affects: 04 SRS (FR-TA-083, FR-TA-096a, FR-BA-046), 05 stories (US-8.7), 09 data model, 13 (R36, OQ47).

### C19. Launch offer: Cowos gives the first 3 to 5 tenants a free period through offer codes (added 2026-11-11, v0.5)

**Request (2026-11-11):** for the first three or five tenants Cowos is free; Cowos gives them promo codes.

**What the pack now says:** SSPL creates offer codes in the Super Admin (discount %, months, number of tenants, last date to redeem) and a tenant enters one on the Billing page after signing in; there is no code field on the public sign-up form (FR-SA-059, FR-TA-183; eng review 6). A 100% code makes the server invoices ₹0 for the covered months. These tenants use the same sign-up, plans and tenant states as everyone else, so the pilot machinery removed in v0.3 does not come back.

This changes the v0.3 statement "no free pilot programme": there is still no separate pilot programme, but SSPL can now waive its charges for chosen tenants with a code. It does not change "0% commission" (C1) or the tenant's own promo codes for its customers (FR-TA-150). The free duration is set on each code (decided 2026-11-11). Decided in CEO review 4: a tenant on a 100% code needs no payment method until the free period ends, and a code can carry a monthly message credit so the offer is free for messages too. The number of tenants and the credit amount are values SSPL enters on the code (13 OQ48).

Affects: 04 SRS (FR-SA-059, FR-TA-183), 05 stories (US-10.9), 09 data model, 13 (OQ48), 14 build plan weeks 17–18.

### C20. Change any part of the brand at any time, on the website and the booking app (added 2026-12-07, v0.6)

**Request (2026-12-07):** after the site is built, the owner can still edit it, including the background colour and the logo: everything on the website and the booking app.

**What the pack now says:**
- **Everything stays editable after publishing.** The owner can edit the theme, branding, sections, pages and content in the draft at any time. The live site doesn't change until the owner publishes (FR-TA-040, FR-TA-022a). Only the first publish goes to SSPL review; later publishes go live within about 2 minutes (FR-TA-042).
- **Background colour.** The branding editor adds a page background colour for light mode and, optionally, one for dark mode (FR-TA-022). Surfaces, text and borders are derived from it and checked for contrast the same way as the other colours. If a choice fails, its lightness is adjusted and the owner sees a before/after (23A).
- **One publish updates both apps.** Branding (logo, favicon, colours, background, font pair, button shape and light/dark mode) is part of the published site version. The booking app reads it from that same version, so one publish updates the website and the booking app together, and a rollback restores both (FR-TA-022a, FR-BA-045). A booking-only tenant (FR-TA-006) publishes branding for its booking app the same way.
- **Tenant Admin keeps its own background.** Tenant Admin uses the owner's colour on buttons and navigation (DESIGN.md) but not the owner's background colour, so the screens staff work in stay plain and readable.

Affects: 04 SRS (FR-TA-022, FR-TA-022a, FR-BA-045), 05 stories (US-2.2, US-2.9), 08 §9, 09 data model (Site branding), DESIGN.md, 13 (R38).

### C21. Photos of each seat, cabin and room (added 2026-12-07, v0.6)

**Request (2026-12-07):** the tenant adds a photo of a seat or room while building or changing the seat map, so customers can preview seats and cabins.

**What the pack now says:**
- **In the builder.** Selecting a desk, cabin or meeting-room block opens its details panel, which has a Photos field: up to 5 photos per seat or unit, each with alt text (FR-TA-068m). With several seats selected, "Add photos to 12 seats" gives them all the same photos, stored once. Units that aren't on a map get the same field in the product's Units list.
- **Photos go live with the map.** Photo changes made in the builder go live with the next "Publish map", like every other map change. "Preview as customer" shows them first.
- **In the booking app.** Tapping a seat, cabin or room opens a sheet with its photos (swipe, full screen), label, floor, seat type, tags and price, and a "Pick this seat" button (FR-BA-013b). A seat with no photos of its own shows its seat type's photo (FR-TA-068i). With neither, the sheet shows the details without an image. Booked seats can be viewed but not picked. The list view offers the same photos.
- **Fast on phones.** Photos load only when a seat is opened, as small responsive variants from the media pipeline (FR-PL-030). The map itself carries no images.

This replaces "tapping a seat shows its type photo" in FR-BA-013a with a photo of the seat itself. It doesn't change OQ44: customers still never see the uploaded floor plan.

Affects: 04 SRS (FR-TA-068m, FR-BA-013a, FR-BA-013b), 05 stories (US-4.15, US-6.9), 09 data model (UnitPhoto), 10 API (seat map draft, unit photos), 13 (R39, OQ51).

### C22. Five structural website themes for different kinds of coworking business, and one booking app for all (added 2026-12-07, v0.6)

**Request (2026-12-07):** add 3 to 5 structural themes for tenant websites, based on coworking business cases. The booking site stays the same for every tenant; tenants change only the colours, background colour, logos and so on. The design and code must make it possible to add more structural themes later.

**What the pack now says:**
- **Five themes at launch (decided 2026-12-07, D18).** Each theme gives a different page structure for one kind of coworking business, not just a colour scheme. They differ in section order and which sections are on by default, hero layout, how spaces and prices are shown, the primary action, density and type:

| Theme | Made for | Structure |
|-------|----------|-----------|
| Loft | Creative and maker spaces in converted buildings; studios | Full-bleed photo hero with a solid scrim; Gallery straight after the hero; About and Testimonials before Spaces & Pricing; bold condensed type |
| Metro | Business-district and tech-park spaces selling desks and meeting rooms by the hour or day | Split hero with today's seats left and the next free meeting room; Spaces & Pricing straight after the hero as dense rows; Location and transit high; primary action Book |
| Courtyard | Boutique, neighbourhood and wellness-led spaces; small teams; women-first spaces | Calm split hero; About and Amenities before prices; Testimonials prominent; generous spacing and warm humanist type |
| Campus | Startup hubs, incubators and community spaces selling memberships and day passes | Photo-led hero with the community line; Gallery and member Testimonials early; monthly plans and day passes lead Spaces & Pricing; FAQ high |
| Suite | Managed offices, private cabins and virtual offices sold through tours and quotes | Quiet split hero with Book a tour as the primary action; cabins and suites first in Spaces & Pricing, enquire-only products allowed; Contact form and trust lines (address, GSTIN, hours) high |

  The content stays theme-independent, so switching theme keeps everything (FR-TA-021). Every theme meets the shared rules: the first-screen contract, hero rules, word limits and the badge (FR-TA-033 to FR-TA-035, FR-TW-003).
- **One booking app for every tenant (decided 2026-12-07, D19).** The booking app no longer takes a header, footer or type scale from the website theme. This replaces design 16A and eng re-review R13. Every tenant's booking app has the same screens and layout, and takes only the tenant's branding: logo, colours, background colour, font pair, button shape and light/dark mode (FR-BA-045).
- **Fonts are a brand choice.** Font pairs now form one shared catalogue instead of 2 per theme. Each theme suggests 2 pairs, and the owner may pick any pair in the catalogue. The chosen pair applies to the website and the booking app (FR-TA-022; 25A as amended).
- **Built so more themes can be added.** A theme is a self-contained package that registers itself in the theme registry. It has a manifest (key, name, business case, supported sections with their order and defaults, hero kind, density, primary action, suggested font pairs and version), its section components, and CSS that may use only the branding tokens. One shared contract test runs on every registered theme. Adding a theme means adding one package and passing those checks: no database migration and no change to the booking app, builder, renderer or API. SSPL releases the theme in the Super Admin catalog once its Lighthouse, axe and screen-reader checks pass (FR-TA-020a, FR-SA-040).

This reverses CEO-S3 (2 themes at launch, themes 3–4 six weeks later) and the four-direction limit in 24A.

Affects: 01, 03 (BR-06, §6), 04 SRS (FR-MW-007, FR-TA-020, FR-TA-020a, FR-TA-022, FR-BA-045, FR-SA-040), 05 stories (US-2.1, US-2.10), 07 (NFR-PERF-02, NFR-PERF-04, NFR-PERF-12, NFR-A11Y-08), 08 §8–§9, 09 data model (Theme, ThemeVersion), 12 release plan, 13 (D18, D19, R37, OQ52), 14 build plan §4b, design doc "Revision 3", DESIGN.md, `web/packages/themes`.

### C23. Plans, trial and offers are configuration, and the Usage plan is behind a feature flag (added 2026-12-08, v0.7)

**Request (2026-12-08):** the subscriptions and plans should be configurable, like the free trial and offer percentages. The Usage plan is shown only when a feature flag is on. Once the platform is built, nothing commercial should need a code change: everything is configurable.

**What the pack now says (decided 2026-12-08, D20; amends D1):**
- **A plan catalogue in Super Admin (FR-SA-020a).** SSPL creates any number of plans instead of exactly two. Each plan has a name, a short description, a type (**Fixed fee** or **Usage**), a billing cycle (monthly, or annual [proposed]), for a Fixed fee plan the fee in ₹ excluding GST and the message allowance per channel, a visibility (Public: shown on the pricing page and offered to tenants; Hidden: assigned by SSPL only), a display order and a status (Draft, Active, Retired). Plans live in a rate card version, so a price change still takes effect on a 1st and never changes a past bill (Pricing Rule #4). Whether each Usage-type plan has its own slab tables or all Usage plans share the version's tables is open (13 OQ60); the pack assumes shared tables until then. A Retired plan is no longer offered; tenants on it stay on it until they or SSPL move them.
- **Plans differ only in price, never in features.** Every plan has every feature and there are no plan limits (Pricing Rule #2 stays, FR-PL-061).
- **The Usage plan is behind a platform feature flag (FR-SA-041a).** `usage_plan_enabled` is off or on for the whole platform. Off: no Usage-type plan is shown on the pricing page or offered to a tenant, and SSPL can't assign one. Tenants already on a Usage plan stay on it until moved [proposed]. Metering keeps running for every tenant either way, because it feeds the SSPL cost view (Pricing Rule #10).
- **Trial and billing values are settings, not code (FR-SA-042).** SSPL edits, in Super Admin: trial length (default 14 days), the TrialEnded reminder days (default days 15, 22, 29 and 40), the day a tenant is Suspended (default day 45), the invoice due period (default 10 days), the dunning stage days (Pricing Rule #8), the wallet floor (default −₹500) and the minimum top-up (default ₹500). A change applies to trials started and invoices issued after it; it is audited and never changes a running trial or an issued invoice [proposed].
- **Offer percentages stay on offer codes.** Offer codes already carry their discount %, months, message credit, number of tenants and last date (FR-SA-059). New: a code can be limited to chosen plans [proposed].
- **No code change for commercial changes.** A new plan, a new price, a different trial length or a new offer needs no code change and no deploy (NFR-CFG-01). Feature flags are platform-wide, with a per-tenant override where the flag allows one (FR-SA-041, FR-SA-041a).

Affects: 03 BRD §7, 04 SRS (FR-SA-020, FR-SA-020a, FR-SA-041, FR-SA-041a, FR-SA-042, FR-SA-059, FR-PL-060, FR-PL-061, FR-PL-062, FR-MW-013), 07 (NFR-CFG-01), 08, 09 data model (Plan, PlatformSetting, FeatureFlag), 10 API, 13 (D20, OQ55), design doc Pricing Rules #2, #4, #7, #12 ("Revision 4").

### C24. Public sites show the Usage plan without its units (added 2026-12-08, v0.7)

**Request (2026-12-08):** for the Usage plan, the marketing site and other public sites should not show how the usage price is worked out: no unit measurements.

**What the pack now says (decided 2026-12-08, D21):**
- **The cowos.in pricing page and every other public page** (marketing pages, help centre, sign-up) describe a Usage plan in plain words only: its name, its description from the plan catalogue and, if SSPL enters one, a typical monthly figure such as "most small spaces pay ₹X to ₹Y a month" [proposed]. They never show request units, storage units, meter definitions or slab tables (FR-MW-013).
- **Fixed fee plans** show their fee and what is included in plain words, for example "includes 1,000 WhatsApp messages a month".
- **Units stay visible where a bill is checked.** A tenant on a Usage plan still sees the units per meter and the slab breakdown on its own server invoice and, from Phase 2, on its Billing page in Tenant Admin (FR-TA-175). Super Admin shows everything. This keeps the brief's "transparent cost breakdown" for the tenant who pays.
- The commission savings calculator stays on the pricing page.

This replaces "the pricing page shows the rate card in force, with one slab table per meter" (FR-MW-013, Pricing Rule #4).

Affects: 03 BRD §7, 04 SRS (FR-MW-003, FR-MW-013), design doc Pricing Rule #4 and design decision 28A, 13 (D21, OQ56).

### C25. Promo codes for a particular customer (added 2026-12-08, v0.7)

**Request (2026-12-08):** in the Tenant Admin, the tenant can add a promo code for a particular customer.

**What the pack now says:**
- **Customer-specific codes (FR-TA-150a).** When creating a promo code, the Owner (or a Manager for assigned locations) can limit it to one or more named customers, picked from the customer list. Only those customers, signed in to the booking app, can redeem it. Because checkout takes a promo code before the OTP sign-in, a customer-specific code is accepted provisionally and confirmed at sign-in; if the signed-in customer is not on the code, the discount is removed before payment with the "This code isn't valid" message [proposed]. Anyone else who types it gets the same "This code isn't valid" message as for an unknown code, so the code's existence isn't revealed [proposed].
- **Created from the customer's profile too.** "Give a promo code" on a customer's profile opens the promo code form with that customer already chosen. The profile lists the codes given to the customer and whether they were used.
- **Optional message to the customer.** The tenant can send the code to the customer by WhatsApp, SMS or email from the profile; the message is charged to the tenant's wallet like any other (Pricing Rule #6) [proposed].
- A customer-specific code is always Private (FR-TA-156): never shown in offer banners. All other promo code rules apply: type, value, max discount, validity, usage limits, products and locations (FR-TA-150). Staff applying a code on a customer's behalf (FR-TA-159) can apply it only for that customer.

This is the tenant's own promo code for its customers. It does not change 0% commission (C1) or SSPL's offer codes for tenants (C19).

Affects: 04 SRS (FR-TA-150, FR-TA-150a, FR-TA-156, FR-TA-159, FR-BA promo entry), 05 stories (US-4.16), 09 data model (PromoCodeCustomer), 10 API.

### C26. SSPL's manual verification of a new tenant is behind a feature flag (added 2026-12-08, v0.7)

**Request (2026-12-08):** we decided earlier that Cowos verifies each new tenant manually. Add a feature flag: either manual verification is required, or the tenant goes live straight after entering all its business details.

**What the pack now says (decided 2026-12-08, D23):**
- **Platform flag `manual_verification_required`** in Super Admin (FR-SA-041a). Its value at launch is set by the product owner (13 OQ57); the pack assumes **on**, which is today's behaviour.
- **On:** the tenant's first publish goes to SSPL's review queue, as now (FR-SA-010, D12).
- **Off:** when the Owner has entered all the business details (legal name, GSTIN or PAN, address, contact) and the automated checks pass (GSTIN or PAN verification, phone and email verified, and the content scan), the first publish goes live at once with no SSPL step (FR-SA-010a). The payment-gateway rule doesn't change: a tenant may publish while Razorpay KYC is pending, with online payment off until it completes (33A).
- **A failed check still goes to a person.** If any automated check fails or can't run (for example the GSTIN service is down), the tenant goes to the manual review queue with the reason, whatever the flag says.
- **Per-tenant override [proposed].** SSPL can require manual review for one tenant even when the flag is off. SSPL can always unpublish or suspend a live tenant (FR-SA-011).
- Turning the flag on or off is audited and does not affect tenants already waiting in the queue [proposed].

D12 (review the first publish only, not every publish) still applies whenever manual review happens.

Affects: 04 SRS (FR-SA-010, FR-SA-010a, FR-SA-041a, FR-TA-041, FR-TA-042), 05 stories (US-1.x onboarding, US-3.1, US-10.x review queue), 06 Flow 1, 13 (D23, R40, OQ57).

### C27. Leads, plans and billing in Tenant Admin move to Phase 2; SSPL bills tenants from Super Admin at launch (added 2026-12-08, v0.7)

**Request (2026-12-08):** in the Tenant Admin, the leads and the plan and billing features should be in Phase 2.

**What the pack now says (decided 2026-12-08, D22):**
- **Moved to Phase 2 in Tenant Admin:** the leads pipeline and lead conversion (FR-TA-112, FR-TA-113, the "new leads" dashboard tile, lead conversion reports), the Billing page (FR-TA-175), payment methods (FR-TA-176), the self-serve wallet page and top-up (FR-TA-180), the usage alert setting (FR-TA-181), plan choice and switch (FR-TA-182) and offer code entry (FR-TA-183).
- **Enquiries at launch [proposed].** Without the pipeline, a website contact form, an Enquire product or a tour request is sent to the Owner by email and WhatsApp (platform message, not charged) and kept as a read-only list "Enquiries" in Tenant Admin (FR-TA-184), so nothing is lost. Phase 2 turns these into leads (13 OQ58).
- **Billing still runs at launch, operated by SSPL in Super Admin (FR-SA-060).** Metering, the rate card and plan catalogue, monthly rating, server invoices, the notification wallet and dunning stay launch scope. What changes is who acts: SSPL, not the Owner, chooses or switches the tenant's plan (from the 1st of the next month), activates the tenant at the end of its trial, records how it pays, attaches offer codes (FR-SA-059) and tops up the wallet when the tenant pays.
- **The Owner still gets every bill and pays online.** Invoices, payment links, wallet low-balance notices and dunning reminders go to the Owner by email and WhatsApp, each with a Razorpay payment link. These are platform messages, never charged to the tenant's wallet, so they still reach an Owner whose wallet is empty. A paid wallet top-up link credits the wallet automatically [proposed]. Tenant Admin shows only a status banner when something needs action (trial ending, wallet low, invoice past due), with the payment link and "Contact Cowos" (FR-TA-184).
- **Tenant states don't change.** At launch the move from Trial or TrialEnded to Active is made by SSPL in Super Admin when the tenant has agreed a plan (FR-PL-062). Phase 2 returns these actions to the Owner, with the same rules.

Affects: 03 BRD §7, 04 SRS (FR-TA-112, FR-TA-113, FR-TA-173, FR-TA-174, FR-TA-175, FR-TA-176, FR-TA-180 to FR-TA-184, FR-SA-060, FR-PL-062), 05 stories (E9, lead and billing stories), 06 flows, 12 release plan, 14 build plan, BACKLOG, 13 (D22, OQ58, OQ59).

### C28. Customers check themselves in by scanning a QR at the door (added 2026-12-08, v0.7)

**Request (2026-12-08):** add self check-in: the customer scans a QR at the door.

**What the pack now says:**
- **Off by default, per location.** The Owner turns on self check-in in the location's check-in rules (FR-TA-083) and chooses the kind of door QR (decided 2026-12-08: the tenant chooses per location):
  - **Printed poster** (the default). Tenant Admin makes a printable poster with the tenant's logo, the location name, "Scan to check in" and a QR (FR-TA-096b). The QR never changes until the Owner makes a new one, which stops the old posters working. A photo of it works from anywhere, so this proves less: each such check-in is marked "Self (poster)".
  - **Door screen.** "Open door screen" in Tenant Admin turns a tablet or TV at the entrance into a page that shows a QR that changes every 30 seconds; each code is accepted for 60 seconds [proposed], so a photo stops working within a minute. The device is linked once by an Owner or Manager and shows no customer data. Each such check-in is marked "Self (door screen)". If the screen loses its connection it shows "Ask at the desk to check in".
- **Two ways in for the customer (FR-BA-048).**
  1. From the desk pass: "Check in at the door" opens the phone camera inside the pass and scans the door QR. No sign-in is needed, because the pass link already identifies the booking.
  2. With the phone's own camera: the door QR opens the booking app's check-in page for that location. A signed-in customer sees today's bookings there; anyone else signs in with the usual OTP or opens their pass.
- **The same checks as at the desk (FR-TA-096a).** The door QR's tenant and location must match the booking, which must be confirmed, not cancelled and not already checked in, and the time must be inside the check-in window. The result fills the screen: green with the seat or room and time, or red with the reason ("Check-in opens at 9:50"). Customers can't override the window; they are told to ask at the desk.
- **Several bookings at once.** If the customer has more than one booking at that location inside the window (a desk and a meeting room), they choose which to check in, or "Check in all" [proposed].
- **Staff stay in control.** Today view shows each self check-in with its method and time. An Owner or Manager can undo a self check-in with a reason, which is audited [proposed]. The no-show rule doesn't change (FR-TA-096).
- **Safe to put on a wall.** The door QR holds no personal data and opens only the check-in page for that location. A replaced poster, an expired screen code or another tenant's code is refused. Attempts are limited to 10 per pass or customer in 10 minutes [proposed].

Affects: 04 SRS (FR-TA-083, FR-TA-096, FR-TA-096b, FR-BA-037, FR-BA-048), 05 stories (US-8.14, US-8.15), 06 Flow 8, 09 data model (CheckInPoint, CheckIn), 10 API, 12, 13 (R43, OQ61), 14 §4c, design doc "Revision 4" (RV4-6).

### C29. Domains: two choices in Tenant Admin, and Cowos addresses on `cowos.in` (added 2026-12-08, v0.7)

**Request (2026-12-08):** the Tenant Admin domain screen has only two radio buttons: "your own domain", where the Owner enters the address, or Cowos, which gives addresses like `abc.cowos.in` and `abc.cowos.in/book`.

**What the pack now says (decided 2026-12-08, D4):**
- **Two radio buttons (FR-TA-050).** **Use a Cowos address** (the default): the website at `<slug>.cowos.in` and the booking app at `<slug>.cowos.in/book`. **Use my own domain:** the Owner enters the address (for example `www.acmehub.in`) and gets the DNS steps (FR-TA-051). The Cowos address keeps working in both cases and is always shown.
- **The booking app is always at `/book`.** On the Owner's own domain it is at `<entered address>/book`, the same pattern as the Cowos address. The separate choice between `book.<domain>` and `<domain>/book` is removed (FR-TA-053). A booking-only tenant, whose website is elsewhere, enters a subdomain such as `book.acmehub.in`, which then serves the booking app [proposed] (FR-EM-001, 13 OQ62).
- **Tenant sites move to `cowos.in`; the admin portals move off it.** Tenant Admin and Super Admin move to a separate admin domain `cowosadmin.in` (`app.cowosadmin.in` and `ops.cowosadmin.in`, named on 2026-12-08), so a tenant page can never reach an admin session. `cowos.in` keeps the marketing site, and its apex holds no signed-in session [proposed].
- **Safeguards between tenants.** Tenant hosts on `cowos.in` are the same site for the browser, so the booking app uses host-only `__Host-` cookies and checks a CSRF token and the Origin header on every call that changes data (NFR-SEC-07). Slugs that clash with platform hosts (`www`, `app`, `ops`, `api`, `admin`, `mail`, `notify`, `edge`, `book`, `help`, `blog`, `status` and similar) are reserved (FR-SA-041).
- **One wildcard certificate `*.cowos.in`** covers every Cowos address; `abc.cowos.in` is one level deep, so the wildcard covers it.
- **Accepted risk (13 R44).** If a tenant site is flagged for phishing or spam, the flag can cover `cowos.in` and so the marketing site. Tenant emails go from a separate sending subdomain, `notify.cowos.in` (11 §5).

This replaces the v0.1 recommendation in C5 (tenant sites on a separate `cowos.site`, admin on `cowos.in`), and drops the plan to add `cowos.site` to the Public Suffix List.

Affects: 04 SRS (FR-TA-050, FR-TA-051, FR-TA-053, FR-EM-001, FR-MW-012, FR-SA-041), 05 stories (US-3.1, US-3.3 and the settings and DNS-check stories), 06 flows, 07 (NFR-SEC-07), 08 §3, §6, §7, 11 §5, 13 (D4, OQ7, R44, OQ62), 14 §5, ADR-0004, design doc "Revision 4" (RV4-7).

### C30. Dedicated hosting for a tenant that asks for it, and tenants buy their own domains (added 2026-12-08, v0.7)

**Request (2026-12-08):** if a tenant wants a separate container, Cowos should be able to provide it, and billing for those tenants should reflect the container and domain charges. Cowos does not buy domains: the tenant buys its own domain, pays the registrar and enters it in Tenant Admin.

**What the pack now says (decided 2026-12-08, D24; amends D2):**
- **Dedicated hosting is a dedicated cell (FR-SA-054).** The tenant gets its own app server (the API, worker and renderer containers) and its own PostgreSQL database, running the same code and the same releases as the shared platform, in the same AWS region. Its website stays on S3 and CloudFront like every other tenant's [proposed]. Every feature stays the same: dedicated hosting buys isolation and capacity, never extra features (Pricing Rule #2).
- **Phase 2 [assumed; owner to confirm, 13 OQ63].** Until then every tenant is on the shared platform. The architecture already allows a tenant to move to its own database without a code change (NFR-MT-08).
- **SSPL sets it up.** A tenant asks through "Contact Cowos" or sales. In Super Admin, SSPL chooses a dedicated hosting size, provisions the cell from infrastructure as code, copies the tenant's data across in a planned window with a short read-only period [proposed], and switches the tenant catalog to the new cell. A tenant can be moved back to the shared platform the same way. Every step is audited.
- **Sizes and prices are configuration (FR-SA-020b).** In the plan catalogue SSPL defines dedicated hosting add-ons (for example Small, Medium, Large): a name, a description, the server and database sizes behind it (seen only by SSPL), a monthly price in ₹ excluding GST, a visibility (Hidden by default, offered by SSPL) and a status. Add-ons live in the rate card version, so a price change takes effect on a 1st and never changes a past bill (NFR-CFG-01). The pack sets no prices.
- **Billing (FR-PL-060).** The server invoice gets one line per add-on, for example "Dedicated hosting · Medium", billed monthly in arrears and prorated by day in the first and last month, like a Fixed fee plan. The tenant's plan still applies on top. On a Usage plan, the server usage meters are still recorded but not billed while the tenant is on dedicated hosting, because the add-on covers the server [proposed] (13 OQ64). Messages are billed as usual.
- **SSPL sees the real cost.** Each cell's AWS resources are tagged with the tenant, and the SSPL cost view shows each cell's actual monthly cost next to its add-on revenue, so SSPL can set prices with a margin (FR-SA-022, Pricing Rule #10).
- **Domains: tenants buy their own.** Cowos never buys or registers a domain for a tenant. The tenant buys it from any registrar, pays the registrar, and enters it under "Use my own domain" (FR-TA-051, C29). The planned "Buy a domain" feature is removed (FR-TA-056).
- **Domain charge is configurable.** The plan catalogue has a "Custom domain" add-on with a monthly price SSPL sets, ₹0 by default, so connecting a domain is free unless SSPL decides otherwise [proposed] (13 OQ65). It appears on the server invoice only when its price is above ₹0.

- **Where the Owner is asked about a domain (launch).** Never at sign-up: the Cowos address works from day one. (1) A new wizard step **"Your web address"** just before Publish shows the two radio buttons, with "Use a Cowos address" preselected; under "Use my own domain" a line says the Owner can buy a domain from a registrar such as GoDaddy, Hostinger or BigRock and come back to enter it at any time, with a link to a "How to buy a domain" help article. The step can be skipped (FR-TA-001). (2) An optional setup checklist item "Connect your own domain", which stays on the dashboard after the first publish (FR-TA-002). (3) The domain settings screen shows the same choices and help (FR-TA-050). No domain price is shown anywhere (decided 2026-12-08).
- **Where a tenant is asked about dedicated hosting.** Never during onboarding. (1) The cowos.in pricing page has one line under the plans, "Need your own server and database? Talk to us", which opens the Book a demo form (FR-MW-013). (2) The Book a demo form has an optional checkbox "We need dedicated hosting", and Super Admin tags those requests (FR-MW-008, FR-SA-057). (3) From Phase 2, Tenant Admin has a "Dedicated hosting" card with a **Request** button that sends a request to SSPL; nothing changes until SSPL agrees the size and price and sets it up (FR-TA-185). (4) Super Admin can show SSPL a hint on tenants whose usage is above a level SSPL sets, so SSPL can offer it [proposed] (FR-SA-054).

This answers 13 OQ20 (how a dedicated cell is charged) and moves the dedicated cell from Phase 3 to Phase 2.

Affects: 04 SRS (FR-MW-008, FR-MW-010, FR-MW-013, FR-TA-001, FR-TA-002, FR-TA-050, FR-TA-185, FR-SA-020b, FR-SA-022, FR-SA-054, FR-SA-057, FR-PL-060, FR-TA-051, FR-TA-056), 05 stories (US-1.10, US-9.12, US-10.5, US-10.19, US-10.20), 06 Flow 1a, 07 (NFR-MT-08), 08 §5.1, 09 data model (PlanAddOn, TenantAddOnPeriod, Cell), 10 API, 12 release plan, 13 (D24, OQ20, OQ63 to OQ65, R45), 14 §4c, BACKLOG, ADR-0024, design doc "Revision 4" (RV4-8).

---

## 3. Decisions you need to make

The full list with owners and deadlines is in [13-risks-open-questions-decisions.md](13-risks-open-questions-decisions.md). D1, D2, D4, D7, D16 and D17 to D24 are decided (D4 and D20 to D24 on 2026-12-08, pack v0.7). D3, D5 and D6 are still Proposed and block engineering:

| ID | Decision | My recommendation | Needed by |
|----|----------|-------------------|-----------|
| D1 | Pricing model | **Decided 2026-11-02, revised 2026-11-04 (revision 2 the same day):** the tenant chooses a Fixed plan (flat monthly fee, unlimited server usage, messages within a fair-use allowance) or a Usage plan (metered server usage and notifications in slabs SSPL configures); every feature on both; 0% commission (C1). **Amended 2026-12-08 (D20):** SSPL configures any number of plans in a plan catalogue, and the Usage plan is shown only when its feature flag is on (C23) | Done |
| D2 | Hosting model | **Decided 2026-11-04:** shared multi-tenant on one app server + managed PostgreSQL + S3/CloudFront, hybrid-ready (C2, Rule #11). **Amended 2026-12-08 (D24):** a tenant that asks gets a dedicated cell, charged as a monthly add-on (C30) | Done |
| D3 | Payment model | Tenant's own Razorpay via OAuth; no Route (C4) | Before payments sprint; start Razorpay Partner application now (takes weeks) |
| D4 | Domains | **Decided 2026-12-08:** tenant sites on `<slug>.cowos.in` with `/book`; Tenant Admin and Super Admin on a separate admin domain (C29) | Done; buy `cowos.in` and `cowosadmin.in` in week 1 |
| D5 | Badge text | "Powered by Cowos" (C6) | Before theme design |
| D6 | Multi-tenancy DB strategy | Shared schema + `tenant_id` + RLS (see 08) | Before sprint 0 |

---

## 4. Pricing and billing (decided 2026-11-04)

The binding rules are Pricing and Billing Rules #1–#13 in `docs/designs/cowos-platform-v1.md`. BRD §7 and the release plan (12) carry them as requirements. The free pilot programme of 2026-11-02 is removed. Summary of the charging rules:

| Topic | Rule |
|-------|------|
| Plans (Rule #12, amended by C23) | SSPL configures the plans in a plan catalogue (any number, each of type Fixed fee or Usage); Usage plans are offered only when the `usage_plan_enabled` flag is on. Fixed plan: one flat monthly fee set by SSPL on each rate card version; unlimited server usage, not billed; messages included up to a monthly allowance per channel, then paid from the wallet at Usage plan prices; fee billed in arrears, prorated by day only in the first and last month, not charged while Suspended or after cancellation. Usage plan: no fee; the meters, slabs and wallet below apply. The Owner chooses at activation and can switch at any time, effective the 1st of the next month; at launch SSPL does this for the Owner in Super Admin (C27). |
| Meters (Rule #3) | Server request units: 1 unit = 1,000 requests served for the tenant (CloudFront requests on its website and booking-app hosts, plus API requests resolved to it). WAF-blocked requests and SSPL's own health checks and monitoring are not counted. Server storage units: 1 unit = 1 GB-month of the tenant's media and files, averaged from daily snapshots. Notification units: 1 unit = 1 message, metered separately for OTP SMS, other SMS, WhatsApp and email. A WhatsApp message followed by its SMS fallback counts once on each meter. |
| Slabs (Rule #4) | Each meter has its own telescopic slab table in the Super Admin rate card. A slab price can be ₹0. Each rate card version takes effect on the 1st of a month; invoices and wallet debits use the version in force when the usage happened. Counts reset at the start of each calendar month in IST. |
| Server invoice (Rule #5) | Monthly in arrears, calendar month in IST, issued on the 1st for the previous month. Fixed plan: one plan line. Usage plan: one line per server meter with units and slab breakdown. Plus GST. Due in 10 days. Razorpay payment link, or optional UPI Autopay or e-mandate (₹5,000 per-tenant maximum, RBI pre-debit notice). Usage plan invoices and (from Phase 2) billing pages show units per meter, the slab breakdown and a month-to-date estimate, updated daily. Public pages never show units or slabs (C24). |
| Notification wallet (Rule #6) | Prepaid. Each message is debited at its channel's slab price for the month-to-date count, in one atomic step with the count (eng R4). At zero balance, SMS and WhatsApp fall back to email. OTPs and emails continue down to a −₹500 floor. What stops at the floor is open (13 OQ23). The wallet page shows the month-to-date count and current slab per channel. |
| Trial (Rule #7) | 14 days by default; the length is a Super Admin setting (C23). Publish on a platform subdomain only. No plan fee and server usage is not billed. Notifications need wallet balance from day one. The tenant becomes Active when it adds a payment method and chooses a plan; at launch SSPL activates it in Super Admin (C27). |
| SSPL cost view (Rule #10) | Super Admin shows SSPL's actual AWS and messaging-provider cost (AWS Data Exports, CUR 2.0, from production) next to billed revenue per month, so SSPL can set slab prices. CUR is not used to bill tenants. |

Other rules: tenants go live after the production entry gate passes, with 10 tenants live at launch (Rule #1, 12 §4); unpaid server invoices follow BRD §7.3 from launch (Rule #8); tenants sign up self-serve with the onboarding wizard from launch, and the "Book a demo" form stays as a lead channel (Rule #9); one app server hosts the platform (Rule #11, C2). The Fixed plan fee, its allowances and the slab prices are set by the product owner before launch (13 OQ35, OQ21). Seat maps (Rule #13) ship at launch (C13).

---

## 5. Release phases

The release plan (12 §1) has the detail. Requirement tables use these phase codes:

| Code | Phase | Indicative timing | What ships |
|------|-------|-------------------|------------|
| P1 | Phase 1 (MVP launch) | Weeks 1–25 (small-team build plan, 14) [estimated] | Everything needed for tenants to sign up, publish, take paid bookings and pay SSPL: self-serve sign-up with the 14-day trial and the onboarding wizard, settings screens with the owner checklist, builder with 2 themes, seat maps with seat picking (C13), booking app, payments and invoices, front desk, CRM, notifications with the slab-priced wallet, custom domains, the plan catalogue (Usage plans behind a flag), metering, the rate card, server invoices, collection and dunning operated by SSPL from Super Admin (C27), and Super Admin with Demo requests, the tenant scorecard, the dunning dashboard, the business dashboard and the SSPL cost view. Themes 3–4 follow about 6 weeks after launch (CEO-S3). |
| P2 | Phase 2 | Months 7–10 | "Run the space on Cowos": memberships, widget, PWA; in Tenant Admin, the leads pipeline and self-serve plans and billing (C27). |
| P3 | Phase 3 | Months 11–18 | "Scale and integrate". |

---

## 6. Document index

| # | Document | What's in it |
|---|----------|--------------|
| 01 | [Product Vision & Scope](01-product-vision-and-scope.md) | Problem, goals, users, value proposition, scope, assumptions |
| 02 | [Personas, Roles & Permissions](02-personas-roles-permissions.md) | Personas, role definitions, permissions matrix |
| 03 | [Business Requirements (BRD)](03-business-requirements.md) | Business objectives, rules, pricing, billing lifecycle, builder approach |
| 04 | [Software Requirements (SRS)](04-software-requirements-specification.md) | Numbered functional requirements per application, MoSCoW |
| 05 | [User Stories](05-user-stories.md) | Epics and stories with Given/When/Then |
| 06 | [Key User Flows](06-user-flows.md) | Onboarding to publish, integration, booking, refund, suspension |
| 07 | [Non-Functional Requirements](07-non-functional-requirements.md) | Isolation, security, performance, availability, SEO, DPDP |
| 08 | [High-Level Architecture](08-architecture.md) | Components, tenancy, domains/SSL, storage, jobs, CI/CD |
| 09 | [Data Model](09-data-model.md) | Entities, relationships, key constraints |
| 10 | [API Modules](10-api-modules.md) | Modules and key endpoints |
| 11 | [Integrations](11-integrations.md) | Payments, SMS, WhatsApp, email, maps, calendar |
| 12 | [Release Plan](12-release-plan.md) | MVP, Phase 2, Phase 3 |
| 13 | [Risks, Open Questions & Decisions](13-risks-open-questions-decisions.md) | Risk register, open questions, decision log |
| 14 | [Build Plan](14-build-plan.md) | Build order of the apps, weekly sprints with their user stories, team, outside dependencies, cut list (small team using Claude Code) |
