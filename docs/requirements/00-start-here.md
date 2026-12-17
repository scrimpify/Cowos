# 00 · Start Here: Questions, Assumptions, and What I'd Change

> Cowos requirements pack · Version 0.7 (draft) · Owner: SSPL Product · Date: 2026-12-08

This pack has 13 deliverables (files `01` to `13`). Read this file first. It holds five things:

1. Clarifying questions, each with the assumption the rest of the pack uses if you don't answer.
2. The index of changes to the original brief (C1 onwards). Each change is its own document in [changes/](changes/README.md).
3. The decisions you need to make before engineering starts.
4. Pricing and billing (decided 2026-11-04).
5. The release phases.

v0.3 applies the product owner's revision of 2026-11-04 to the approved design doc `docs/designs/cowos-platform-v1.md`: metered slab pricing (Pricing and Billing Rules #1–#11), one app server for hosting (Rule #11), and no pilot programme. Design decisions 1A–33A and the engineering and CEO review decisions that the revision does not replace still stand.

v0.4 applies revision 2 of the same day: two pricing plans, Fixed and Usage (Pricing Rule #12), and grid seat maps that owners build and customers pick seats from, at launch (Rule #13, change C13). It adds a build plan for a small team using Claude Code (14), with a launch target of week 20 [estimated]. Revision 2 was reviewed on 2026-11-05 (CEO review 3, eng review 5, Design Review 3 in the design doc).

v0.5 (2026-11-11) adds five requested changes, C15 to C19 in section 2: floors with an uploaded floor plan to trace over and prices by seat type; renewals and "booking ending" alerts; a tenant-managed amenity list; check-in by QR or code inside a configurable window; and SSPL offer codes that make Cowos free for the first 3 to 5 tenants. They were reviewed on 2026-11-11 (CEO review 4, eng review 6, Design Review 4 in the design doc), and the build plan was re-estimated for them on 2026-11-30 (14 §4a). Decided 2026-11-11: Cowos launches only when all the features are complete, so all five are launch scope and the launch date follows the re-estimated build plan: week 23 [estimated], up from week 20 (13 OQ42, owner to confirm).

v0.6 (2026-12-07) adds three requested changes, C20 to C22 in section 2. First, owners can change any part of their brand at any time after the site is built, the background colour and logo included, and one publish updates the website and the booking app together. Second, owners add photos of each seat, cabin and room in the seat map builder, and customers see those photos before they pick. Third, five structural website themes, each made for one kind of coworking business, ship at launch; the booking app keeps one structure for every tenant and takes only the tenant's branding, and themes are packages, so more can be added later. The product owner decided two points on 2026-12-07: all 5 themes are launch scope (13 D18), and the brand font pair applies to the booking app too (13 D19). v0.6 was CEO-reviewed (CEO review 5) and eng-reviewed (eng review 8) on 2026-12-08; its design review is still open (13 OQ53). It adds about 7 developer-weeks and moved launch from week 23 to week 25 [estimated] (14 §4b; 13 OQ50); with v0.7 and the CEO review 5 cuts, eng review 8 moved it to week 27 [estimated] (14 §4c; 13 OQ59, owner to confirm).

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
| Q13 | Do you have the domains? | **Answered 2026-12-08 (D25):** Cowos uses SSPL's company domain `scrimpifysoftware.com` and buys no other: SSPL's apps under `cowos.scrimpifysoftware.com` (`admin.`, `ops.`, `api.`), tenant sites at `<slug>.sites.scrimpifysoftware.com` and booking apps at `<slug>.booking.scrimpifysoftware.com`. See Change C31. |
| Q14 | Language support? | English only in Phase 1. Content model stores text so Telugu/Hindi can be added in Phase 3. |
| Q15 | Is a free trial allowed? | Yes, for every new tenant from launch (Pricing Rule #7). **Changed 2026-12-08 (D26, C32):** a trial works exactly like a subscribed tenant; the only difference is that it has not paid SSPL yet. The trial ends at a milestone: a set number of bookings made by customers in the booking app, each counted once when it first reaches Confirmed (a booking cancelled or no-show later still counts; one never confirmed, such as requested, held, awaiting payment, expired or declined, does not; staff-entered bookings do not; CEO review 5, R5-D1), or a set number of days, whichever comes first. SSPL sets both for each tenant in Super Admin; a default applies at sign-up. No card needed. The tenant can publish on the platform subdomain or its own domain, indexed from the start, with a "Trial" ribbon in admin (not on the public site). After the milestone, a grace period of a set number of days follows (SSPL sets it per tenant); if the tenant has not chosen a plan and paid by its end, its website and booking app go offline and its data is kept. Server usage is not billed during the trial, and SMS and WhatsApp notifications are sent with no wallet-balance condition, within a daily trial message cap (CEO review 5, R5-S1): past the cap non-OTP messages go by email for the rest of the day. |
| Q16 | Who handles customer support for end customers (members)? | The tenant. SSPL supports tenants only. The booking app shows the tenant's contact details, never SSPL's. |

---

## 2. Changes I recommend to the brief

Each change lists the original idea, the problem, and the better alternative. All later documents assume these changes. If you reject one, the affected sections are listed so you know what to rework.

Each change now has its own document in [changes/](changes/README.md), one file per change, like the ADRs. A new requirement is added there as the next number (C38 onwards), never inside this file.

| ID | Change | Added |
|----|--------|-------|
| [C1](changes/C01-pricing-a-fixed-plan-or-a-usage.md) | Pricing: a Fixed plan or a Usage plan (metered server usage and notifications in slabs) + 0% commission | decided, D1 |
| [C2](changes/C02-hosting-one-ec2-per-tenant-shared-multi.md) | Hosting: one EC2 per tenant → shared multi-tenant platform on one app server (hybrid later) | decided, D2 |
| [C3](changes/C03-tenant-websites-must-be-server-rendered-or.md) | Tenant websites must be server-rendered or pre-rendered, not a client-side SPA | original recommendation, pack v0.1 |
| [C4](changes/C04-payments-razorpay-route-split-settlement-tenant-s.md) | Payments: Razorpay Route (split settlement) → tenant's own Razorpay account via OAuth | original recommendation, pack v0.1 |
| [C5](changes/C05-domain-structure-fix-the-wildcard-certificate-trap.md) | Domain structure: fix the wildcard certificate trap and isolate tenant sites from the admin domain | original recommendation, pack v0.1 |
| [C6](changes/C06-badge-powered-by-sspl-powered-by-cowos.md) | Badge: "Powered by SSPL" → "Powered by Cowos" | original recommendation, pack v0.1 |
| [C7](changes/C07-booking-modes-not-everything-should-be-book.md) | Booking modes: not everything should be "Book and pay now" | original recommendation, pack v0.1 |
| [C8](changes/C08-publishing-approvals-approve-the-tenant-once-not.md) | Publishing approvals: approve the tenant once, not every publish | original recommendation, pack v0.1 |
| [C9](changes/C09-mobile-pwa-not-per-tenant-native-apps.md) | Mobile: PWA, not per-tenant native apps | original recommendation, pack v0.1 |
| [C10](changes/C10-embedding-in-an-existing-website-subdomain-link.md) | Embedding in an existing website: subdomain link first, widget second, no raw iframes for checkout | original recommendation, pack v0.1 |
| [C11](changes/C11-things-missing-from-the-brief-that-coworking.md) | Things missing from the brief that coworking tenants will ask for in week one | original recommendation, pack v0.1 |
| [C12](changes/C12-things-in-the-brief-that-are-expensive.md) | Things in the brief that are expensive for the value, moved later | original recommendation, pack v0.1 |
| [C13](changes/C13-seat-maps-owners-draw-their-space-customers.md) | Seat maps: owners draw their space, customers pick a seat like a movie ticket | decided, revision 2 |
| [C14](changes/C14-conversational-assistants-chat-that-fills-the-form.md) | Conversational assistants: chat that fills the form, one per app | after launch; added 2026-11-11 |
| [C15](changes/C15-layout-floors-an-uploaded-floor-plan-to.md) | Layout: floors, an uploaded floor plan to trace over, and prices by seat type | added 2026-11-11, v0.5 |
| [C16](changes/C16-renewals-and-booking-ending-alerts.md) | Renewals and "booking ending" alerts | added 2026-11-11, v0.5 |
| [C17](changes/C17-amenities-the-tenant-configures.md) | Amenities the tenant configures | added 2026-11-11, v0.5 |
| [C18](changes/C18-validating-a-booking-at-the-desk-qr.md) | Validating a booking at the desk: QR or code, inside a check-in window | added 2026-11-11, v0.5 |
| [C19](changes/C19-launch-offer-cowos-gives-the-first-3.md) | Launch offer: Cowos gives the first 3 to 5 tenants a free period through offer codes | added 2026-11-11, v0.5 |
| [C20](changes/C20-change-any-part-of-the-brand-at.md) | Change any part of the brand at any time, on the website and the booking app | added 2026-12-07, v0.6 |
| [C21](changes/C21-photos-of-each-seat-cabin-and-room.md) | Photos of each seat, cabin and room | added 2026-12-07, v0.6 |
| [C22](changes/C22-five-structural-website-themes-for-different-kinds.md) | Five structural website themes for different kinds of coworking business, and one booking app for all | added 2026-12-07, v0.6 |
| [C23](changes/C23-plans-trial-and-offers-are-configuration-and.md) | Plans, trial and offers are configuration, and the Usage plan is behind a feature flag | added 2026-12-08, v0.7 |
| [C24](changes/C24-public-sites-show-the-usage-plan-without.md) | Public sites show the Usage plan without its units | added 2026-12-08, v0.7 |
| [C25](changes/C25-promo-codes-for-a-particular-customer.md) | Promo codes for a particular customer | added 2026-12-08, v0.7 |
| [C26](changes/C26-sspl-s-manual-verification-of-a-new.md) | SSPL's manual verification of a new tenant is behind a feature flag | added 2026-12-08, v0.7 |
| [C27](changes/C27-leads-plans-and-billing-in-tenant-admin.md) | Leads, plans and billing in Tenant Admin move to Phase 2; SSPL bills tenants from Super Admin at launch | added 2026-12-08, v0.7 |
| [C28](changes/C28-customers-check-themselves-in-by-scanning-a.md) | Customers check themselves in by scanning a QR at the door | added 2026-12-08, v0.7 |
| [C29](changes/C29-domains-two-choices-in-tenant-admin-and.md) | Domains: two choices in Tenant Admin, and Cowos addresses on `cowos.in` | added 2026-12-08, v0.7 |
| [C30](changes/C30-dedicated-hosting-for-a-tenant-that-asks.md) | Dedicated hosting for a tenant that asks for it, and tenants buy their own domains | added 2026-12-08, v0.7 |
| [C31](changes/C31-all-urls-on-scrimpifysoftware-com.md) | All URLs on `scrimpifysoftware.com`, booking and admin as subdomains, a public API host, test and prod | added 2026-12-08, v0.7 |
| [C32](changes/C32-the-trial-ends-at-a-booking-or-day-milestone.md) | The trial is the full product until a booking or day milestone, then a grace period | added 2026-12-08, v0.7 |
| [C33](changes/C33-walk-ins-verify-the-phone-with-an-otp.md) | Walk-ins verify their phone with an OTP | added 2026-12-17, v0.7 |
| [C34](changes/C34-desks-and-a-cabin-or-room-in-one-booking.md) | Desks and a cabin or room in one booking | added 2026-12-17, v0.7 |
| [C35](changes/C35-check-in-always-needs-the-code-or-qr.md) | Check-in always needs the code or the QR | added 2026-12-17, v0.7 |
| [C36](changes/C36-the-booking-app-as-redesigned-in-the-prototype.md) | The booking app as redesigned in the prototype | added 2026-12-17, v0.7 |
| [C37](changes/C37-shorter-owner-sign-up-and-a-4-step-setup-wizard.md) | Shorter owner sign-up and a 4-step setup wizard | added 2026-12-17, v0.7 |
| [C38](changes/C38-a-shorter-booking-path-like-cinema-apps.md) | A shorter booking path, like cinema and coworking apps [withdrawn 2026-12-17] | added 2026-12-17, v0.7 |
| [C39](changes/C39-ideas-from-wework-and-myhq.md) | Ideas from WeWork and myHQ: deadlines, refunds and arrival [proposed, OQ76] | added 2026-12-17, v0.7 |
| [C40](changes/C40-day-pass-packs-and-meeting-room-guests.md) | Day-pass packs and meeting-room guests [proposed, OQ77] | added 2026-12-17, v0.7 |
| [C41](changes/C41-a-payments-tab-and-the-tenants-own-razorpay-account.md) | A Payments tab, and the tenant's own Razorpay account [proposed, OQ78] | added 2026-12-17, v0.7 |

---

## 3. Decisions you need to make

The full list with owners and deadlines is in [13-risks-open-questions-decisions.md](13-risks-open-questions-decisions.md). D1, D2, D7 and D17 to D26 are decided (D20 to D26 on 2026-12-08, pack v0.7); D4 and D16 were decided and then superseded the same day, by D25 and D26. D3, D5 and D6 are still Proposed and block engineering:

| ID | Decision | My recommendation | Needed by |
|----|----------|-------------------|-----------|
| D1 | Pricing model | **Decided 2026-11-02, revised 2026-11-04 (revision 2 the same day):** the tenant chooses a Fixed plan (flat monthly fee, unlimited server usage, messages within a fair-use allowance) or a Usage plan (metered server usage and notifications in slabs SSPL configures); every feature on both; 0% commission (C1). **Amended 2026-12-08 (D20):** SSPL configures any number of plans in a plan catalogue, and the Usage plan is shown only when its feature flag is on (C23) | Done |
| D2 | Hosting model | **Decided 2026-11-04:** shared multi-tenant on one app server + managed PostgreSQL + S3/CloudFront, hybrid-ready (C2, Rule #11). **Amended 2026-12-08 (D24):** a tenant that asks gets a dedicated cell, charged as a monthly add-on (C30) | Done |
| D3 | Payment model | Tenant's own Razorpay via OAuth; no Route (C4) | Before payments sprint; start Razorpay Partner application now (takes weeks) |
| D4 | Domains | **Superseded 2026-12-08 by D25:** every Cowos URL is on `scrimpifysoftware.com` (C31) | Done |
| D25 | URLs and environments | **Decided 2026-12-08:** `cowos.`, `admin.cowos.`, `ops.cowos.`, `api.cowos.` and `hooks.cowos.scrimpifysoftware.com` for SSPL; `<slug>.sites.` and `<slug>.booking.scrimpifysoftware.com` for tenants (or `www.` and `booking.` on their own domain); test and prod only, with a `test.` prefix (C31) | Done; delegate DNS subzones and submit the Public Suffix List entries in Sprint 0 |
| D5 | Badge text | "Powered by Cowos" (C6) | Before theme design |
| D6 | Multi-tenancy DB strategy | Shared schema + `tenant_id` + RLS (see 08) | Before sprint 0 |

---

## 4. Pricing and billing (decided 2026-11-04)

The binding rules are Pricing and Billing Rules #1–#13 in `docs/designs/cowos-platform-v1.md`. BRD §7 and the release plan (12) carry them as requirements. The free pilot programme of 2026-11-02 is removed. Summary of the charging rules:

| Topic | Rule |
|-------|------|
| Plans (Rule #12, amended by C23) | SSPL configures the plans in a plan catalogue (any number, each of type Fixed fee or Usage); Usage plans are offered only when the `usage_plan_enabled` flag is on. Fixed plan: one flat monthly fee set by SSPL on each rate card version; unlimited server usage, not billed; messages included up to a monthly allowance per channel, then billed as invoice lines at Usage plan slab prices (D27); fee billed in arrears, prorated by day only in the first and last month, not charged while Suspended or after cancellation. Usage plan: no fee; the meters and slabs below apply. The Owner chooses at activation and can switch at any time, effective the 1st of the next month; at launch SSPL does this for the Owner in Super Admin (C27). |
| Meters (Rule #3) | Server request units: 1 unit = 1,000 requests served for the tenant (CloudFront requests on its website and booking-app hosts, plus API requests resolved to it). WAF-blocked requests and SSPL's own health checks and monitoring are not counted. Server storage units: 1 unit = 1 GB-month of the tenant's media and files, averaged from daily snapshots. Notification units: 1 unit = 1 message, metered separately for OTP SMS, other SMS, WhatsApp and email. A WhatsApp message followed by its SMS fallback counts once on each meter. |
| Slabs (Rule #4) | Each meter has its own telescopic slab table in the Super Admin rate card. A slab price can be ₹0. Each rate card version takes effect on the 1st of a month; invoices (server and message lines) use the version in force when the usage happened. Counts reset at the start of each calendar month in IST. |
| Server invoice (Rule #5) | Monthly in arrears, calendar month in IST, issued on the 1st for the previous month. Fixed plan: one plan line. Usage plan: one line per server meter with units and slab breakdown. Plus GST. Due in 10 days. Razorpay payment link, or optional UPI Autopay or e-mandate (₹5,000 per-tenant maximum, RBI pre-debit notice). Usage plan invoices and (from Phase 2) billing pages show units per meter, the slab breakdown and a month-to-date estimate, updated daily. Public pages never show units or slabs (C24). |
| Messages (Rule #6) | **Changed 2026-12-08 (D27, ADR-0027, CEO review 5):** at launch there is no prepaid wallet. Each message is counted per channel (OTP SMS, other SMS, WhatsApp, email) and priced at its channel's slab price for the month-to-date count (eng R4: the count is atomic). Messages above any plan allowance are charged in arrears as invoice lines on the monthly invoice, in the monthly rating run; the R23 credit and an offer code's message credit are lines on the invoice. SSPL has one heavy-sender alert setting. If SMS or WhatsApp fall back to email, it is by the trial cap (R5-S1) or the tenant's own event toggles, not by a zero balance. The prepaid wallet (atomic debit, −₹500 floor, minimum top-up, paid top-up link, email fallback at zero balance) is decided after launch with 13 OQ67. Pricing Rule #6 is amended by D27. |
| Trial (Rule #7) | **Changed 2026-12-08 (D26, C32):** the full product, free until a milestone: a number of bookings (each customer booking counted once, at its first Confirmed, R5-D1) or a number of days (default 14), whichever comes first; then a grace period of a number of days (default 30), then Suspended (offline, data kept). SSPL sets trial bookings, trial days and grace days as defaults and per tenant (C23, C32). Publish on the platform subdomain or the tenant's own domain, indexed. No plan fee and server usage is not billed. Notifications are sent with no wallet-balance condition. The tenant becomes Active when it adds a payment method and chooses a plan; at launch SSPL activates it in Super Admin (C27). |
| SSPL cost view (Rule #10) | Super Admin shows SSPL's actual AWS and messaging-provider cost (AWS Data Exports, CUR 2.0, from production) next to billed revenue per month, so SSPL can set slab prices. CUR is not used to bill tenants. |

Other rules: tenants go live after the production entry gate passes, with 10 tenants live at launch (Rule #1, 12 §4); unpaid server invoices follow BRD §7.3 from launch (Rule #8); tenants sign up self-serve with the onboarding wizard from launch, and the "Book a demo" form stays as a lead channel (Rule #9); one app server hosts the platform (Rule #11, C2). The Fixed plan fee, its allowances and the slab prices are set by the product owner before launch (13 OQ35, OQ21). Seat maps (Rule #13) ship at launch (C13).

---

## 5. Release phases

The release plan (12 §1) has the detail. Requirement tables use these phase codes:

| Code | Phase | Indicative timing | What ships |
|------|-------|-------------------|------------|
| P1 | Phase 1 (MVP launch) | Weeks 1–27 (small-team build plan, 14) [estimated; eng review 8, 13 OQ59] | Everything needed for tenants to sign up, publish, take paid bookings and pay SSPL: self-serve sign-up with the 14-day trial and the onboarding wizard, settings screens with the owner checklist, builder with 2 themes, seat maps with seat picking (C13), booking app, payments and invoices, front desk, CRM, notifications billed on the invoice at slab prices (no wallet at launch, D27), custom domains, the plan catalogue (Usage plans behind a flag), metering, the rate card, server invoices, collection and dunning operated by SSPL from Super Admin (C27), and Super Admin with Demo requests, the tenant scorecard, the dunning dashboard, the business dashboard and the SSPL cost view. Themes 3–4 follow about 6 weeks after launch (CEO-S3). |
| P2 | Phase 2 | Months 7–10 | "Run the space on Cowos": memberships, widget, PWA; in Tenant Admin, the leads pipeline and self-serve plans and billing (C27). |
| P3 | Phase 3 | Months 11–18 | "Scale and integrate". |

---

## 6. Document index

| # | Document | What's in it |
|---|----------|--------------|
| C | [Requirements changes](changes/README.md) | One document per change to the brief, C1 onwards; every new requirement starts here |
| 01 | [Product Vision & Scope](01-product-vision-and-scope.md) | Problem, goals, users, value proposition, scope, assumptions |
| 02 | [Personas, Roles & Permissions](02-personas-roles-permissions.md) | Personas, role definitions, permissions matrix |
| 03 | [Business Requirements (BRD)](03-business-requirements.md) | Business objectives, rules, pricing, billing lifecycle, builder approach |
| F | [Feature area documents](features/README.md) | One document per feature area (F01 to F18): its functional requirements, user stories and flows |
| 04 | [Software Requirements (SRS)](04-software-requirements-specification.md) | Conventions and MoSCoW codes; lists the feature document that holds each functional requirement |
| 05 | [User Stories](05-user-stories.md) | Epic index and open questions on draft stories; lists the feature document that holds each story |
| 06 | [Key User Flows](06-user-flows.md) | Lists the feature document that holds each flow |
| 07 | [Non-Functional Requirements](07-non-functional-requirements.md) | Isolation, security, performance, availability, SEO, DPDP |
| 08 | [High-Level Architecture](08-architecture.md) | Components, tenancy, domains/SSL, storage, jobs, CI/CD |
| 09 | [Data Model](09-data-model.md) | Entities, relationships, key constraints |
| 10 | [API Modules](10-api-modules.md) | Modules and key endpoints |
| 11 | [Integrations](11-integrations.md) | Payments, SMS, WhatsApp, email, maps, calendar |
| 12 | [Release Plan](12-release-plan.md) | MVP, Phase 2, Phase 3 |
| 13 | [Risks, Open Questions & Decisions](13-risks-open-questions-decisions.md) | Risk register, open questions, decision log |
| 14 | [Build Plan](14-build-plan.md) | Build order of the apps, weekly sprints with their user stories, team, outside dependencies, cut list (small team using Claude Code) |
