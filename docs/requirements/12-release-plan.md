# 12 · Release Plan

> Cowos requirements pack · v0.7 draft · Durations assume the team in 00 Q12 (2 BE, 2 FE, 1 full-stack/DevOps, 1 QA, part-time designer, PM). Treat them as planning estimates, to be re-estimated after sprint 0.

## 1. Phase overview

| Phase | Code | Theme | Indicative timing | Exit criteria |
|-------|------|-------|-------------------|---------------|
| Sprint 0 | P1 | Foundations and long-lead approvals | Weeks 1–3 | Domains bought; Razorpay Partner, DLT, WhatsApp, SES production applications submitted; CloudFront multi-tenant routing spike passed or Caddy fallback chosen (R5); repo, CI, Terraform skeleton, environments up; DESIGN.md and the 2 launch theme designs approved (22A) |
| Phase 1 (MVP launch) | P1 | "Sign up, draw the space, publish a site, take paid bookings, pay SSPL" | Weeks 2–25 with the small-team build plan (14) [estimated], to be re-estimated for v0.7 (14 §4c, 13 OQ59); weeks 4–28 with the full team (§3) | Production entry gate passed (§4.1); 10 tenants live at launch (Pricing Rule #1); launch checklist (§4.2) passed |
| Later themes | P1 | More structural themes, added as packages (FR-TA-020a) | When a business case needs one | Each passes Lighthouse, axe and the screen-reader pass before SSPL releases it in the catalog (00 §C22) |
| Phase 2 | P2 | "Run the space on Cowos" | Months 7–10 | Memberships live for tenants; widget used by ≥10 tenants; PWA installs measurable; the Tenant Admin leads pipeline and self-serve plans and billing live (00 §C27); dedicated hosting offered as a priced add-on (00 §C30) |
| Phase 3 | P3 | "Scale and integrate" | Months 11–18 | E-invoicing; accounting exports; WordPress plugin |

There is no Billing release. Every tenant pays from the end of its trial, so metering, the rate card, rating, server invoices, the slab-priced wallet, collection, dunning, the 14-day trial, self-serve sign-up and the onboarding wizard ship at launch (Pricing Rules #3–#9). This reverses the CEO review's deferral (CEO-S1, CEO-S2) and adds back roughly 3 weeks of 1 BE + 1 FE and about 1.5 weeks of FE before launch [estimated, from the CEO review]. All tenant states (BRD §7.3) are in use from launch.

**v0.7 (2026-12-08, 00 §C23 to C30, D20 to D23).** Billing still ships at launch, but SSPL operates it from Super Admin (FR-SA-060, D22). Metering, the rate card and plan catalogue, rating, server invoices, the notification wallet and dunning stay launch scope. SSPL chooses or switches each tenant's plan, activates it at the end of its trial, records how it pays, attaches offer codes and tops up its wallet. The Owner still gets every invoice, wallet notice and dunning reminder by email and WhatsApp with a Razorpay payment link, and Tenant Admin shows a status banner when something needs action (FR-TA-184). The Tenant Admin leads pipeline and the self-serve Billing, payment method, wallet, usage alert, plan and offer code screens move to Phase 2. Launch also adds the plan catalogue with Usage plans behind a flag (FR-SA-020a, FR-SA-041a), trial and billing settings (FR-SA-042), customer-specific promo codes (FR-TA-150a), the manual verification flag (FR-SA-010a) and a read-only Enquiries list [proposed]. No commercial change needs a code change (NFR-CFG-01). Launch stays at week 25 [estimated], to be re-estimated for v0.7 (14 §4c, 13 OQ59).

**v0.4 (revision 2, 2026-11-04).** The product owner wants every app finished before selling to tenants, as fast as possible. Two additions are launch scope: the Fixed and Usage plans (Pricing Rule #12), which reuse the rate card, invoice and wallet already designed, and seat maps with seat picking (Rule #13, 00 §C13). The team is a small team using Claude Code: the sprint-by-sprint plan, build order of the apps and user stories per sprint are in **[14-build-plan.md](14-build-plan.md)**, with a launch target of **week 23** [estimated] since the v0.5 re-estimate (week 20 before it). The milestone table in §3 is the full-team plan (launch week 28), kept for comparison.

## 2. Feature split

| Area | Phase 1 (MVP launch, P1) | Phase 2 | Phase 3 |
|------|--------------------------|---------|---------|
| Marketing site | Product pages, pricing page with the 0% commission promise and a card per Public plan in the plan catalogue (Usage plans only when `usage_plan_enabled` is on), each in plain words with no units, meters or slab tables (FR-MW-013, 00 §C24) (28A, Pricing Rules #4, #12), savings calculator, demo sites (one per launched theme), "Book a demo" form with spam protection, privacy notice and storage in Super Admin as Demo requests (CEO-A2), public sign-up (FR-MW-005), referral capture (FR-MW-006), slug availability check (FR-MW-012), help centre | Blog, city landing pages, case studies | Partner/reseller portal |
| Onboarding | 10-step wizard in the 4A order (FR-TA-001), GSTIN format/checksum, PAN derivation and GSTIN legal-name lookup, Places autocomplete (FR-TA-004), booking-only path (FR-TA-006), demo inventory with the "Sample" label and its publish check (FR-TA-008); settings screens for every setup step (business details, location, hours, theme, branding, inventory, policies, Razorpay connect with MFA); dashboard checklist with the owner-only steps (FR-TA-002) (Pricing Rule #9) | AI copy assistant, assisted-onboarding tooling | Import from existing website (scrape content) |
| Site builder | 5 structural themes at launch (Loft, Metro, Courtyard, Campus, Suite), registered through the theme registry; one booking app structure for every theme (FR-BA-045) (00 §C22); branding tokens with OKLCH colour roles and contrast check (23A), the background colour included and editable at any time after publishing (00 §C20); 12 section types, custom pages, SEO fields, analytics IDs, device preview, share preview | More themes as packages, blog, draft vs live compare, scheduled publish | Multi-language content, HTML embed, white-label admin |
| Publish & domains | Versions + rollback, first-publish review, or go-live on the first publish when `manual_verification_required` is off and the automated checks pass (FR-SA-010a, 00 §C26), Cowos addresses (`<slug>.sites…`, `<slug>.booking…`), custom domain with DNS guides + auto SSL, 301 canonicalisation, health alerts | Badge removal (if decided, 13 OQ4), domain change history | Domain purchase via reseller, static IPs for apex |
| Inventory | Locations (1 in UI, many in data), 6 product types, units + pools, seat maps with templates, paint tools, auto labels, seat assignment and draft/publish (FR-TA-068 to 068d), hourly/daily/weekly/monthly pricing, member price field, add-ons, buffers, lead time, holidays, maintenance, tour slots, deposits | Multi-location UI, peak/off-peak pricing | Dynamic pricing (the floor plan behind the grid moved to launch in v0.5, FR-TA-068g and 068h) |
| Booking app | Phone/email OTP, browse, availability as duration then a list of start times (1A), unit list selection, seat picking on the seat map with "Any available seat", "Seat us together" and an accessible list view (FR-BA-013), price breakdown with GST, coupons, checkout in the 2A order (summary, OTP, hold, pay), Razorpay Checkout, confirmation + QR + `.ics`, desk pass, Request to Book, Enquire/Tour, my bookings, cancel, reschedule, invoices, bill-to-company | PWA + push, member credits at checkout, membership purchase, virtual office application with KYC upload, company admin, self check-in, in-app notifications | Waitlist, gift cards / passes, single "Cowos Member" native app (only if data supports it) |
| Front desk & bookings | Calendar views, today view, Today on the map with drag to move a seat (FR-TA-068e), staff bookings, approvals, cancel/override, reschedule, QR check-in, self check-in at the door by poster or door screen (v0.7, C28), no-show, timeline | Recurring bookings, visitor management | Access control integrations |
| CRM | Customers, companies with GSTIN, customer-specific promo codes from the customer's profile (FR-TA-150a, 00 §C25), tours, read-only Enquiries list with an email and WhatsApp alert to the Owner [proposed] (00 §C27, 13 OQ58), import/export, DPDP queue | Leads pipeline and lead conversion (FR-TA-112, FR-TA-113, 00 §C27), segments + broadcasts (consent-checked), lead source analytics | Automations (follow-up sequences) |
| Payments & invoices | Razorpay OAuth + key fallback, test/live, payments list, offline payments, GST invoices, credit notes, bills of supply, deposits | Second gateway, monthly consolidated company invoices, GSTR-1 export, TDS recording | E-invoicing IRN, Tally/Zoho Books |
| Memberships | Data model only | Plans, credits ledger, renewals, pause/upgrade/cancel | UPI Autopay for member renewals |
| Notifications | Email (SES), SMS (DLT), WhatsApp from Cowos number; channel toggles; delivery log; prepaid wallet with per-channel slab pricing, month-to-date counts, email fallback at zero balance and the −₹500 floor for OTPs and emails (Pricing Rule #6, eng R4) | Tenant-owned WhatsApp numbers, tenant sending domain | Two-way WhatsApp inbox |
| Integration with existing sites | `booking.<domain>` CNAME (00 §C31), button snippets, deep links, QR poster | Script widget (floating + inline), widget events, allowed origins | WordPress plugin |
| Platform billing | Full tenant state model (BRD §7.3); trial with nothing billed, 14 days by default (Pricing Rule #7); plan catalogue with Fixed fee and Usage plans, Usage plans behind `usage_plan_enabled` (Rule #12, FR-SA-020a, FR-SA-041a); trial and billing settings (FR-SA-042); metering of request, storage and notification units (Rule #3); rate card with versioned slab tables (Rule #4); rating job on the 1st and server invoices with GST (Rule #5); payment link and UPI Autopay / e-mandate collection; dunning with automatic Restricted and Suspended moves (Rule #8). All operated by SSPL from Super Admin (FR-SA-060, 00 §C27): plan choice and switch from the next 1st, activation at the end of the trial, how the tenant pays, offer codes and wallet top-ups. The Owner gets every bill with a payment link, and a status banner in Tenant Admin (FR-TA-184) | Self-serve in Tenant Admin (00 §C27): Billing page with units per meter, slab breakdown, daily month-to-date estimate and daily usage detail (FR-TA-175), payment methods (FR-TA-176), wallet page and top-up (FR-TA-180), usage alert (FR-TA-181), plan choice and switch (FR-TA-182), offer code entry (FR-TA-183). Annual plans [proposed] (13 OQ55). Reseller billing. Removed in v0.2: annual plan incentives and coupons for plans (no plans, D1) | Dedicated cell charging (open under D1, 13 OQ20) |
| Super Admin | Tenant list/detail, review queue with the manual verification flag (FR-SA-010a), plan catalogue (FR-SA-020a), feature flags (FR-SA-041a), trial and billing settings (FR-SA-042), SSPL billing operations (FR-SA-060), suspend/reinstate with the suspended-page switch (CEO-A1), Demo requests (CEO-A2), tenant scorecard with CSV export (CEO-A4), support grants, rate card and versions, rating runs and server invoices, wallet adjustments, dunning dashboard (FR-SA-023), business dashboard with sign-up, trial and conversion metrics (FR-SA-051), SSPL cost view from CUR 2.0 (Pricing Rule #10), theme catalog, settings, health dashboard, deletion workflow | Announcements, cohort analytics | Cell provisioning, partner management |
| Reports | Dashboard KPIs, CSV exports | Revenue, occupancy heatmap, coupon, lead conversion, churn reports | Benchmarks across tenants (opt-in, anonymised) |
| Platform/infra | Shared multi-tenant on one app server (EC2) running the API, admin portals, booking app, worker and renderer, with automatic instance recovery, an infrastructure-as-code rebuild path and health alarms; managed PostgreSQL (RDS) with backups and PITR; RLS; static sites on S3 + CloudFront; WAF; DR copy; usage metering pipeline (CloudFront standard logs, API request counts, daily storage snapshots); observability, CI/CD, pen test (Pricing Rule #11, D2) | Read replica for reporting, SQS for high-volume queues if needed | Dedicated cells, second pool, multi-region active-passive |
| Conversational assistants (added 2026-11-11, 04 §9) | None. Forms only | One chat assistant per app (marketing site, booking app, Tenant Admin) that collects a form's details in conversation and opens the real form prefilled for review and submit (FR-AI-001 to FR-AI-019). Introduced after launch; the date is the product owner's call (13 OQ37) | More forms and languages, if used |
| Added in v0.5 (2026-11-11, 00 §C15–C19; reviewed 2026-11-11, scheduled in 14 §4 and §4a on 2026-11-30) | Floors, an uploaded floor plan to trace over, seat types with shapes and prices by seat type or unit (FR-TA-068g to 068k, FR-BA-013a); renew or extend and "booking ending" alerts (FR-BA-038, FR-BA-039, FR-TA-084, FR-TA-095a); tenant amenity list (FR-TA-072, FR-BA-047); check-in by QR or code inside a configurable window (FR-TA-083, FR-TA-096a, FR-BA-046); SSPL offer codes for the first 3 to 5 tenants (FR-SA-059, FR-TA-183) | Seat suggestions read from the uploaded plan, if testing on real plans supports it (FR-TA-068l, 13 OQ43) | |
| Added in v0.7 (2026-12-08, 00 §C23–C27; decided, not yet reviewed, 13 OQ54; scheduled in 14 §4c) | Plan catalogue, Usage plan flag and settings, so no commercial change needs code (FR-SA-020a, FR-SA-041a, FR-SA-042, NFR-CFG-01); public pages without units (FR-MW-013); customer-specific promo codes (FR-TA-150a); manual verification flag (FR-SA-010a); SSPL billing operations in Super Admin, the Tenant Admin status banner (FR-SA-060, FR-TA-184) and the Enquiries list [proposed] | Tenant Admin leads pipeline and self-serve plans and billing (00 §C27, D22) | |
| Calendar | `.ics` + add-to-calendar links | Staff iCal feeds | Google/Outlook resource calendar push |

## 3. MVP milestone plan (indicative)

This table is the full-team plan (2 BE, 2 FE, 1 DevOps, 1 QA). The plan the owner chose, a small team using Claude Code with launch at week 23 [estimated] after v0.5, is [14-build-plan.md](14-build-plan.md).

| Weeks | Milestone | Content |
|-------|-----------|---------|
| 1–3 | M0 Foundations | Sprint 0 items above; architecture spikes (CloudFront SaaS Manager, Razorpay OAuth, renderer), the app server and managed PostgreSQL defined as infrastructure as code (Rule #11), RLS + tenant context skeleton, CI with isolation test harness |
| 4–7 | M1 Tenant core | Auth + MFA, self-serve sign-up with referral capture and slug availability check (FR-MW-005, 006, 012), tenant state model with the 14-day trial (BRD §7.3), onboarding wizard in the 4A order with GSTIN legal-name lookup and Places autocomplete (FR-TA-001, 004), settings screens for business/location/hours, branding, media pipeline |
| 8–11 | M2 Builder + publish | 5 themes, section editors, preview, site renderer, versions/rollback, publishing on the Cowos address, review queue, booking-only path (FR-TA-006) |
| 12–15 | M3 Inventory + booking | Products, units, pools, pricing, rules, availability engine, holds with constraints, booking app browse → OTP → hold (1A, 2A), demo inventory with its sample publish check (FR-TA-008) |
| 16–19 | M3b Seat maps | Seat map builder (templates, paint tools, auto labels, assignment, draft/publish with booked-seat protection), seat units in availability and holds, the customer seat picker with list view and "Seat us together", Today on the map with seat moves (FR-TA-068 to 068e, FR-BA-013, NFR-A11Y-10, NFR-PERF-07). Builder tested with 3 early tenant owners (13 R31) |
| 20–22 | M4 Money | Razorpay OAuth + Checkout, webhooks, reconciliation, invoices + credit notes, cancellations/refunds, offline payments; metering of request and storage units, plan catalogue and rate card with Fixed fees, allowances and versioned slab tables (v0.7), rating job on the 1st and server invoices (Fixed plan line or meter lines) with GST, payment link and UPI Autopay / e-mandate collection (Pricing Rules #3–#5) |
| 23–25 | M5 Operations | Front desk views, requests, tours and the Enquiries list (leads pipeline in Phase 2 since v0.7), notifications (email/SMS/WhatsApp) with the slab-priced prepaid wallet (Pricing Rule #6, eng R4), SSPL billing operations in Super Admin and the Tenant Admin status banner (self-serve billing and wallet pages in Phase 2 since v0.7), dunning with automatic Restricted and Suspended moves (Rule #8), custom domains + SSL, Super Admin essentials (Demo requests, tenant scorecard, dunning dashboard, business dashboard, SSPL cost view, suspend/reinstate with the suspended page, support grants) |
| 26–28 | M6 Hardening + launch | Accessibility and performance passes on the 5 launch themes and the seat picker, pen test and fixes, DR drill, app server recovery and rebuild test, production entry gate (§4.1). 10 tenants live, launch (Pricing Rule #1). All 5 themes ship at launch (00 §C22) |

M7 and M8 of v0.2 are removed in v0.3: there is no Billing release, and the pilot programme is removed. Billing, metering, the rate card, sign-up and the wizard are back in M1–M5. That adds roughly 3 weeks of 1 BE + 1 FE and about 1.5 weeks of FE before launch [estimated, from the CEO review], with launch then still at week 24 (13 R22). v0.4 adds M3b and moves launch to week 28 (§1).

Recruiting the first tenants in the beachhead city runs in parallel with the build. Feedback from early tenant owners on setup and booking modes is worth more than any extra feature.

## 4. MVP launch checklist

### 4.1 Production entry gate (Pricing Rule #1)

Tenants go live on production (publishing and live payments) only after every item below passes. That is no earlier than week 22, when the first 3 to 5 tenants go live, and the launch is week 25, with the small-team build plan (14) [estimated] after the v0.6 re-estimate (14 §4b).

- [ ] Cross-tenant isolation suite green for every endpoint; RLS enabled and forced on every tenant table
- [ ] Third-party penetration test done; all critical/high findings fixed
- [ ] Razorpay Partner approval live
- [ ] DLT templates approved; WhatsApp templates approved; SES out of sandbox
- [ ] Verified backups and point-in-time recovery in place, with a documented restore drill
- [ ] Counsel has reviewed the terms of service, the DPA, and the privacy and refund policy templates Cowos generates for tenants (DPDP + consumer protection)

### 4.2 Launch checklist

- [ ] Production entry gate (§4.1) passed
- [ ] Core Web Vitals and Lighthouse budgets met on every launched theme (NFR-PERF-01–03, CEO-S3)
- [ ] axe-core clean and manual screen reader pass on booking flow and every launched theme
- [ ] End-to-end live payment and refund on a real tenant account
- [ ] GST invoice and credit note formats reviewed by a CA
- [ ] Plan catalogue and rate card configured by the product owner, with each Fixed fee plan's fee and allowances and slab tables for every meter (Pricing Rules #4, #12, 13 OQ21, OQ35)
- [ ] Launch values set for `usage_plan_enabled` and `manual_verification_required` (13 OQ57) and for the trial and billing settings (FR-SA-042)
- [ ] SSPL billing operations tested end to end in Super Admin: activate a tenant on a plan, switch a plan from the next 1st, attach an offer code, and credit a wallet top-up paid by link (FR-SA-060)
- [ ] No units, meters or slab tables on any public page (FR-MW-013)
- [ ] At least 5 of the launch tenants have drawn and published a seat map, and a customer has booked a picked seat end to end (Pricing Rule #13)
- [ ] App server automatic instance recovery, infrastructure-as-code rebuild and health alarms in place (Rule #11)
- [ ] On-call rota, runbooks (payments down, DNS/SSL issues, data breach, tenant suspension), status page live
- [ ] Support playbook and help-centre articles for top 20 expected questions (DNS per registrar, Razorpay connection)
- [ ] Super Admin Demo requests and tenant scorecard live, and manual suspend/reinstate tested with the suspended page (CEO-A1, CEO-A2, CEO-A4)
- [ ] 10 tenants live; at least 5 with paid online bookings (Pricing Rule #1)

Each theme added after launch passes the same performance and accessibility checks before its release (FR-TA-020a).

## 5. What we deliberately cut from MVP (and why)

| Cut | Why it's safe to wait |
|-----|----------------------|
| Memberships with credits | Tenants can manage monthly members with monthly bookings + offline payments; build it with real usage data |
| Script widget | `booking.<domain>` link covers existing-website tenants with less risk |
| PWA | Responsive web works; add install + push once booking volume shows repeat use |
| Peak pricing, recurring bookings, broadcasts | Nice to have; low early demand expected |
| Second gateway | Razorpay covers the market; add when a tenant can't use Razorpay |
| ~~Themes 3–4 → launch + about 6 weeks (CEO-S3)~~ Reversed 2026-12-07: all 5 themes ship at launch (00 §C22, 13 D18) | Keeps design work out of the launch-gate weeks, and the directions are validated with 3 early tenant owners first (24A). Frees about 2 weeks of FE + designer time in weeks 22–24 [estimated] |
| Feature tiers, plan limits, annual plans, plan coupons → Removed in v0.2 (D1) | Two pricing plans (Fixed, Usage) differ only in how SSPL charges; every tenant gets every feature (v0.4). Since v0.7 SSPL configures any number of plans in a plan catalogue, still differing only in price (D20); annual plans are [proposed] (13 OQ55) |
| Tenant Admin leads pipeline and self-serve plans, billing, wallet and offer code screens → Phase 2 (v0.7, 00 §C27, D22) | SSPL operates billing from Super Admin for the 10 launch tenants, and the Owner still gets every bill with a payment link; enquiries reach the Owner by email and WhatsApp and stay in a read-only Enquiries list [proposed] (13 R42, OQ58) |

Removed in v0.3: the v0.2 rows that deferred platform billing and the onboarding wizard to the Billing release (CEO-S1, CEO-S2). Both ship at launch (§1).

Removed in v0.4: the "Floor plans" row. Seat maps ship at launch (Pricing Rule #13).

Moved after launch by CEO review 3 (2026-11-05, scope reduction for the fastest launch): the SSPL cost view and CUR import (launch + about 4 weeks), rate card drafts, diff and impact preview (before the first price change), Today on the map and "Seat us together" (after launch), and the Super Admin business dashboard (launch + about 4 weeks). Details in TODOS.md.
