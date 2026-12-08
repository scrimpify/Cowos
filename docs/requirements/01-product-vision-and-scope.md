# 01 · Product Vision & Scope

> Cowos requirements pack · v0.7 draft · Depends on decisions in [00-start-here.md](00-start-here.md)

## 1. Vision statement

> **Every independent coworking space in India gets its own professional website and booking app in one afternoon, takes bookings and payments directly, and keeps 100% of the revenue and 100% of its customer data.**

## 2. Problem statement

Independent coworking operators (1–3 centres, 20–300 seats) run their business on WhatsApp, phone calls, Instagram DMs, and spreadsheets. Specifically:

| Problem | Effect on the operator |
|---------|------------------------|
| No website, or a stale one built by a freelancer years ago | Loses Google searches ("coworking near Hitech City") to aggregators and chains |
| No online booking for meeting rooms or day passes | Front desk spends hours on WhatsApp back-and-forth; walk-ins find the room already taken |
| Leads come through aggregators and listing sites | Pays commission or listing fees per lead or booking; the aggregator owns the customer relationship and can redirect them to a competitor |
| Manual invoicing in Excel or Tally | GST mistakes, missing customer GSTINs, slow month-end collections |
| Global coworking software (Nexudus, OfficeRnD, Cobot, Optix) | Priced in USD per member or per location, built for Western workflows (no UPI, GST, DLT SMS, WhatsApp), heavy to set up |
| Freelance website + separate booking tool | Two vendors, two logins, broken branding, no single customer record |

## 3. Goals and success measures

| Goal | Measure | Target (12 months after MVP launch) |
|------|---------|-------------------------------------|
| G1. Fast time to value | Median time from sign-up to published site | Under 2 hours of tenant effort; under 1 day elapsed (including first-publish review when manual verification is on, D23) |
| G2. Tenants get real direct bookings | % of active tenants with ≥10 paid online bookings/month, from the tenant scorecard (CEO-A4) | ≥60% by month 6 after launch |
| G3. Cost recovery for SSPL (CEO-A5) | Paying tenants; billed server and notification revenue against SSPL's production AWS and messaging-provider cost, tracked monthly in the Super Admin cost view (Pricing Rule #10) | 150 paying tenants; billed server and notification revenue covers SSPL's production AWS and messaging-provider cost by launch + 18 months |
| G4. Retention | Monthly logo churn | ≤3% |
| G5. Badge-driven growth | % of new sign-ups attributed to "Powered by Cowos" referrals | ≥15% |
| G6. Trust | % of tenants who can correctly describe what they pay for (survey) | ≥90% |

## 4. Target users

| Segment | Description | Role in Cowos |
|---------|-------------|---------------|
| Tenant: independent operator | Owner-run space, 1 location, 20–100 seats, no website or a basic one | Primary buyer; the beachhead segment (00 Q1) |
| Tenant: growing operator | 2–5 locations, 100–500 seats, small team, some existing tools | Same product and charge as every tenant (D1) |
| Tenant: hybrid business | Business centre, serviced office, cafe with a meeting room, incubator | Uses meeting room + day pass products |
| Tenant staff | Community manager, front-desk executive | Daily user of Tenant Admin |
| Customer: freelancer / remote worker | Buys day passes, hot desk monthly | Booking app user |
| Customer: startup / SME | Team of 2–20, books cabins and meeting rooms, needs GST invoices | Booking app user with company account |
| Customer: corporate / enterprise team | Needs flexible seats, consolidated invoices, TDS deductions | Booking app user, invoiced monthly |
| Customer: visitor / one-time meeting | Books a meeting room for 2 hours | Booking app user (light account) |
| SSPL staff | Super Admin, Support, Finance | Super Admin Portal |

## 5. Value proposition

### 5.1 For tenants vs. aggregators and marketplaces

| | Aggregator / marketplace | Cowos |
|---|---|---|
| Who owns the customer | Aggregator | Tenant |
| Fee | Commission or listing fee per lead/booking | A plan from SSPL's plan catalogue: a Fixed fee plan (flat monthly fee, unlimited use within message fair use) or, when SSPL offers Usage plans, a Usage plan (metered server usage and notifications); **0% commission** (D1, D20, Pricing Rule #12) |
| Branding | Aggregator's brand; your space is one of many listings | Your logo, colours and domain |
| Competitors shown next to you | Yes | Never |
| Payment settlement | Aggregator collects and pays out on its schedule | Straight to your bank via your own Razorpay account |
| Customer data export | Limited or none | Full export, any time |
| Discovery (new customers) | Strong (their traffic) | Weaker at first (your SEO + Google Business Profile). Cowos does not replace aggregators for discovery; it lets you convert and retain directly |

Positioning point: Cowos is **complementary** to aggregators in year 1. Tenants keep listings for discovery and move repeat customers and members to their own channel, where they pay no commission.

### 5.2 For tenants vs. global coworking software

| | Global coworking software | Cowos |
|---|---|---|
| Price | USD pricing per location/member | INR: plans from SSPL's plan catalogue, every plan with every feature, shown in plain words on the pricing page (D1, D20, D21, Pricing Rules #3–#6, #12) |
| India fit | Card-first, no GST/DLT/WhatsApp defaults | UPI, GST invoices with customer GSTIN, DLT SMS, WhatsApp |
| Website | Usually "bring your own" or a basic portal | Full SEO-ready website + booking app included |
| Setup | Days to weeks, consultant-led | Self-serve sign-up and guided wizard, under 2 hours (4A, Pricing Rule #9) |
| Depth | Deep (access control, accounting integrations, community features) | Focused on website + bookings + payments + invoices first |

### 5.3 For end customers

- Book a room or day pass in under a minute from a phone, pay with UPI.
- Instant confirmation on WhatsApp/SMS/email, GST invoice with their company GSTIN.
- See, cancel, or reschedule bookings without calling.

## 6. Scope

### 6.1 In scope (across all phases)

| Application | Summary |
|-------------|---------|
| Cowos Marketing Web App | Product site, pricing with the "0% commission" promise and the Public plans in plain words, with no units, meters or slab tables (D21, FR-MW-013), Book-a-demo form, savings calculator, sign-up, demo tenant sites, blog/SEO pages, referral attribution |
| Tenant Admin Portal | Onboarding wizard, site builder (themes + sections), inventory and pricing, bookings calendar, Enquiries list at launch [proposed] and the leads pipeline (Phase 2), customers and companies, promo codes (including codes for named customers, FR-TA-150a), memberships, payments and invoices, domain and publishing, billing status banner with payment links at launch (FR-TA-184), staff and roles, reports. Phase 2 (D22): billing page with units per meter, slab breakdown and a daily month-to-date estimate, notification wallet page, plan choice and switch, offer code entry (5A, Pricing Rules #5, #6) |
| Tenant Website | Pre-rendered, SEO-ready, themed website per tenant |
| Tenant Booking App | Responsive (later PWA) booking experience per tenant: browse, check availability, book, pay, manage bookings, invoices, memberships |
| Embeddable integration | Subdomain link (MVP), script widget (Phase 2), WordPress plugin (Phase 3) |
| Cowos Super Admin Portal | Tenant management, KYC and first-publish review when manual verification applies (FR-SA-010, FR-SA-010a), Demo requests and the tenant scorecard (CEO-A2, CEO-A4), plan catalogue (FR-SA-020a), rate card, server invoices and rating runs, dunning, SSPL billing operations at launch: activation, plan choice and switch, payment method record, offer codes, wallet top-ups (FR-SA-060), SSPL cost view (Pricing Rules #4, #5, #10), support tools (audited support access), theme catalog, platform settings and commercial settings (FR-SA-041, FR-SA-042), platform feature flags with per-tenant override (FR-SA-041a), monitoring dashboards |
| Platform services | Usage metering (request, storage and notification units), rating, notifications (email, SMS, WhatsApp), payment gateway adapters, invoicing engine, background jobs, domain/SSL automation, media pipeline, audit logging |

### 6.2 Out of scope (v1 and the foreseeable roadmap unless noted)

| Item | Reason / alternative |
|------|----------------------|
| Free-form drag-and-drop website builder | Section-based themes cover the need; see BRD §6 |
| Per-tenant native iOS/Android apps | PWA instead (C9) |
| SSPL collecting or splitting customer payments | Direct-to-tenant settlement (C4) |
| Feature tiers and plan limits | Every plan in the catalogue includes every feature; plans differ only in price (D1, D20, Pricing Rules #2, #12) |
| Code changes for commercial changes | A new plan, a new price, a different trial length or a new offer is configuration in Super Admin, with no code change and no deploy (D20, NFR-CFG-01) |
| Full accounting (ledger, P&L, payroll) | Export to Tally/Zoho Books (Phase 3 integrations) |
| Physical access control hardware | Phase 3 integration with existing vendors only (no hardware) |
| Marketplace / discovery listing of all Cowos tenants | Possible Phase 3 opt-in "Cowos Network"; would need a separate pricing decision, not commission |
| Lease management for the operator's own landlord | Not our customer's core problem for this product |
| Multi-currency, non-Indian tax regimes | Data model ready; not built until a non-India market is chosen |
| White-labelled Tenant Admin portal on the tenant's domain | Phase 3 at the earliest |

## 7. Assumptions

| # | Assumption | If wrong |
|---|-----------|----------|
| A1 | Tenants can obtain or already have a Razorpay account (or will create one during onboarding; Razorpay onboarding takes 1–5 days) | Offer offline-payment-only mode so tenants can publish while KYC is pending |
| A2 | Tenants accept a mandatory "Powered by Cowos" badge | Revisit badge removal with data (13 OQ4). There are no paid tiers, so any paid add-on would need a change to D1 |
| A3 | Most tenants will use a platform subdomain first and add a custom domain later | Custom domain flow must still be in MVP |
| A4 | Tenants will provide their own photos; many photos are taken on phones | Media pipeline must compress and resize; themes must look good with imperfect photos |
| A5 | End customers mostly pay by UPI | Razorpay Checkout covers UPI, cards, netbanking, wallets |
| A6 | SSPL can obtain TRAI DLT registration and register SMS templates under its entity | Use a CPaaS provider's DLT-registered templates; MVP may launch with email + WhatsApp OTP only |
| A7 | Tenants' GSTIN is optional (small spaces below the GST threshold exist) | Invoices without GSTIN render as "Bill of Supply" / receipt, no tax lines |
| A8 | All data stays in AWS India regions (Mumbai primary, Hyderabad DR) | Matches DPDP expectations and tenant comfort |
| A9 | .NET 10 (LTS, released Nov 2025) is the "latest LTS" at build time | Update to the next LTS when available; no design change |
| A10 | Tenants on a Usage plan accept a metered, slab-priced bill when they can see the usage behind it (Pricing Rules #3–#5) | Bill disputes and churn. The server invoice shows units per meter and the slab breakdown, the Billing page shows daily usage per meter from Phase 2 (D22), and WAF-blocked requests are excluded (13 R29, R30). Usage plans are offered only when the `usage_plan_enabled` flag is on (D20) |
| A11 | One app server carries the platform's admin, booking and API load for the year-1 tenant count (00 Q6) (Rule #11) | Resize the server, or move to more than one instance. The availability target is open (13 OQ25, R28) |

## 8. Product principles

1. **Tenant first, customer second, Cowos third.** The badge is the only Cowos brand element customers see.
2. **Honest money.** No hidden fees. Every rupee a tenant pays SSPL is explained on one screen.
3. **Opinionated over flexible.** Fewer, better themes and defaults that match how coworking sells.
4. **Works on a ₹12,000 Android phone on 4G.** Performance budgets are requirements, not nice-to-haves.
5. **The tenant can leave.** Full data export, domain stays theirs, no lock-in tricks. This builds trust and lowers sales friction.
