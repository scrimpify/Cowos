# 14 · Build Plan: order, sprints and user stories

> Cowos requirements pack · v0.7 draft · 2026-11-04, re-estimated for v0.5 on 2026-11-30 and for v0.6 on 2026-12-07, and for v0.7 and the CEO review 5 cuts on 2026-12-08 (launch week 27, §4c) · For a small team using Claude Code. Week numbers are estimates: re-plan after sprint 3, when the real pace is known.

The product owner wants every app finished before Cowos is sold to tenants, and as soon as possible. This plan builds all six apps with **4 developers who use Claude Code to write most of the code**, a part-time designer, and the product owner accepting work every week. **Launch target: week 27** [estimated], re-estimated for v0.7 and the CEO review 5 cuts by eng review 8 on 2026-12-08 (§4c, 13 OQ59; owner to confirm with OQ42 and OQ50) (week 20 before the v0.5 additions, §4a, week 23 before the v0.6 additions, and week 25 after them, §4b); launch tenants are told "launching week 27–32". **Checkpoint at the end of week 4:** the first paid booking must be demoed end to end; if not, re-plan from the measured pace and the owner chooses between moving the date and cutting from §6 (CEO review 3, R3-P1). **Checkpoint at the end of week 10:** a seat map with two floors and two seat types, traced over a real tenant floor plan, is published and a customer books a seat through the picker on test, and the Dev A and Dev D lanes are on §4 and §4a; if either misses, re-plan the date from the measured pace the same way (v0.5 is never cut) (eng review 7, R7-1). With 3 developers, expect about week 31. The full-team plan in 12 §3 (week 28, set before v0.5) stays as the comparison.

## 1. How we go fast

1. **Thin slices, end to end.** Each sprint finishes something a person can use, through every layer: database, API, screen and test. The first paid booking works in week 4, not month 4.
2. **Claude Code writes, people decide.** For each story the developer gives Claude Code the story, its FRs and the repo's `CLAUDE.md`. Claude Code writes the tests from the acceptance criteria first, then the code. The developer reviews every diff, and a second developer reviews the pull request.
3. **One-week sprints, Friday demo.** The product owner sees working software every Friday and accepts or rejects each story within a day. A rejected story goes back to the top of next week.
4. **Decide in week 1, not later.** D3, D5, D6 and D8–D15 are still Proposed (13 §3). The pack's recommended defaults are used unless the owner changes them by the end of week 1. D3 and D6 block day-one work (the addresses were decided on 2026-12-08 as D25, which replaces D4).
5. **Start slow approvals on day 1.** Razorpay Partner, DLT, WhatsApp templates, SES production access, the Public Suffix List entries and the pen-test booking take weeks no matter how fast we code (§5).
6. **No new scope until launch.** New ideas go in `TODOS.md`. Only bugs and the cut list in §6 change the plan.

## 2. Team

| Who | Owns | Works mostly in |
|-----|------|-----------------|
| Dev A, backend lead | Tenancy, auth, RLS, availability engine, bookings, payments | `api/` |
| Dev B, admin frontend | Tenant Admin: wizard, inventory, site builder, seat map builder, front desk | `web/apps/tenant-admin` |
| Dev C, customer frontend | Booking app, tenant website renderer and themes (Loft, Metro, Courtyard, Campus; Dev D builds Suite), seat picker | `web/apps/booking-app`, `web/apps/renderer`, `web/packages/themes` |
| Dev D, platform and billing | Infrastructure, CI/CD, notifications (message counts and invoice lines, no wallet at launch, D27), plan catalogue, feature flags, settings and rating, Super Admin with SSPL billing operations, marketing site | `infra/`, `api/` billing modules, `web/apps/super-admin`, `web/apps/marketing` |
| Designer (part-time) | 5 launch themes (Loft and Metro by week 6; Courtyard, Campus and Suite by week 16), seat map builder and picker screens, the seat photo sheet, built on `DESIGN.md` (written 2026-11-30), ahead of the sprint that builds them | Figma |
| Product owner | Accepts stories, sets prices (OQ35, OQ21), recruits the first tenants, chases approvals | |

Every developer uses Claude Code. QA is part of every story (tests written first, end-to-end flows in Playwright); the owner and the first tenants do the hands-on testing.

## 3. Build order of the apps

| Order | App | Why this position | Weeks |
|:-:|-----|-------------------|-------|
| 1 | **Platform core** (API, database, tenancy, auth, RLS) | Every app depends on it; tenant isolation must be right from the first table | 1–2 |
| 2 | **Tenant Admin** | The owner must set up a space before anyone can book; it then grows every sprint | 2 onward |
| 3 | **Booking app** | It is the money path. Getting the first real booking and payment working early removes the biggest risk | 3–5 |
| 4 | **Tenant website + the first 2 themes (Loft, Metro)** | Shows the inventory that already exists; publishing and domains come right after | 6–7 |
| 5 | **Seat maps** with floors, floor plans and seat types (builder in Tenant Admin, picker in the booking app) | Builds on products, units and holds from weeks 3–5 | 8–10 |
| 6 | **SSPL billing** (plan catalogue with Usage plans behind a flag, settings, offer codes) and **Super Admin**, from which SSPL operates billing at launch (v0.7, §4c) | No one pays SSPL until the trial ends, so billing can come later, but it must be finished, offer codes included, before the first real tenants in week 22. The first-publish review queue is built earlier, in week 7 | 13–16 |
| 7 | **Marketing site (cowos.scrimpifysoftware.com)** | Sign-up is built in week 2 as a simple page; the full site with the pricing page needs the plan catalogue, so it comes last | 2, 16 |

## 4. Sprint plan

> **Since 2026-12-08 the work runs in 2-week sprints, in [docs/sprints/](../sprints/README.md).** Sprints 1–2 are the prototypes; Sprints 3–15 take this weekly plan two weeks at a time. The table below stays as the estimate the sprints come from.

Stories and the FRs they cite are in the [feature documents](features/README.md); `05-user-stories.md` lists which document holds each story. "New" marks stories still to write (§7) before their sprint starts.

| Week | Sprint goal (Friday demo) | User stories | Who does what |
|------|---------------------------|--------------|---------------|
| 1 | **Sprint 0: foundations.** Empty apps deploy to test on every merge | none (setup, §8) | A: .NET solution, modules, auth skeleton, tenant context + RLS. B and C: React app shells, shared UI package from DESIGN.md tokens, generated API client. D: Terraform (app server, RDS, S3 + CloudFront), CI/CD, isolation test harness, CloudFront multi-tenant spike; Route 53 subzones `cowos.`, `sites.` and `booking.` of `scrimpifysoftware.com`, the wildcard certificates, and the test-only DNS IAM role (08 §7.1, 00 §C31) |
| 2 | **An owner can sign up and set up the business** | US-1.1, US-1.2, US-1.3, US-1.4; new: staff invite | A: sign-up, OTP, Trial state. B: wizard steps 1–4, home checklist. C: sign-up page on cowos.scrimpifysoftware.com, booking app shell. D: SES email, media pipeline, audit log |
| 3 | **The owner can list what they sell** | US-4.1, US-4.2, US-4.3, US-4.4 | A: products, units, pools, prices (one price lookup that every caller uses, unit then product; week 8 adds the seat-type level between them without touching callers, FR-TA-068j), availability engine. B: inventory and policy screens. C: booking app home, product page, start-times list. D: holds with the exclusion constraint, demo inventory |
| 4 | **First paid booking end to end** (Razorpay test mode) | US-6.2, US-6.1, US-5.1; new: desk pass | A: OTP login, hold, Razorpay order, webhook. B: Razorpay connect screen. C: checkout, confirmation, desk pass. D: confirmation email, `.ics`, Playwright booking flow |
| 5 | **The money is right** | US-5.2, US-5.3, US-5.4, US-8.1, US-8.3, US-8.4 | A: GST invoices, credit notes, refunds, reconciliation. B: payments and invoices screens, offline payment. C: My bookings, cancel and reschedule. D: invoice PDFs, idempotency tests |
| 6 | **The owner's website** | US-2.1, US-2.2, US-2.3, US-2.4, US-2.9 | C: renderer, theme registry and contract test, themes Loft and Metro, one branded booking app header and footer (FR-BA-045). B: section editors, branding with background colour and contrast check, rebrand after publish (US-2.9), device preview. A: site versions API. D: S3 publishing, CloudFront |
| 7 | **Go live on the owner's own domain** | US-3.1, US-10.1, US-3.2, US-3.3, US-1.10, US-11.1 | B: publish checks, versions, rollback, domain screens. D: custom domains + SSL, review queue in Super Admin. A: publish pipeline, `data_seq`, edge sync. C: booking app on `booking.<domain>` for the tenant's own domain, including booking-only tenants (00 §C31) |
| 8–10 | **Seat maps with floors and seat types** | US-4.6, US-4.7, US-4.9, US-6.4, US-4.10, US-4.11, US-6.5 | B: seat map builder (templates, paint, labels, assign, publish), floors, floor plan upload as a builder backdrop with the line-up step (tablet and desktop only, DR4-5A), seat types with partition shapes and prices, "Change seat" on the booking. C: seat picker with floor tabs, seat-type chips and "Continue with any <type>" (DR4-1A, DR4-2A), list view. A: seat units in availability and holds, publish rules, auto-assign for older bookings (R3-A1), seat locks (R3-D1), seat-type level in the price lookup, free seats per floor and type in one query (eng review 6 T6). Owner tests the builder with 3 real owners and their real floor plans (R31, CEO review 4 T5). **Week-10 checkpoint** (§1, R7-1) |
| 8–9 (parallel) | **Notifications and enquiries** | US-9.7 (message counts per channel and slab prices, billed on the invoice; no wallet at launch, D27), US-7.1, US-7.2; new: notification settings; new: Enquiries list. US-7.3 (leads pipeline) is Phase 2 (00 §C27) | D: SMS (DLT), WhatsApp, per-channel message counts with an atomic counter, delivery log, the daily trial message cap with email fallback and its alert, the SSPL heavy-sender alert (R5-S1, D27). A (week 9): Request to Book, tours, enquiries from the contact form, Enquire products and tour requests kept for a read-only Enquiries list and sent to the Owner by email and WhatsApp [proposed] (13 OQ58). The leads pipeline is Phase 2 |
| 10 (parallel) | **Safe PDF floor plans** | part of US-4.10 | D: first page of an uploaded PDF converted in an isolated worker with time and memory limits, one at a time, 10 MB cap (eng review 6 T3, R5-4); plan files kept private |
| 11 | **Front desk, check-in, customers and offers** | US-8.2, US-4.5, US-6.3, US-12.1, US-12.2, US-8.7, US-8.14, US-8.15, US-4.12, US-4.16; new: dashboard | B: today view, check-in screen for QR and 6-digit code (DR4-6A), check-in window setting, customers and companies, promo codes with customer-specific codes and "Give a promo code" on the customer's profile (FR-TA-150a, v0.7), dashboard (no "new leads" tile until Phase 2), Enquiries list, amenity list. C: coupon at checkout, code on the desk pass, amenities in the booking app, privacy requests. A: one check-in validator with the window and one list of refusal reasons for QR and code (FR-TA-096a), exports, data requests. D: reminders and notification templates |
| 12 | **Renewals and ending alerts** | US-8.5, US-8.6 | A: renewal hold as an allocation under the booking exclusion constraint, released by the hold-expiry job (eng review 6 T1, R4-1), renew at the current price through checkout. C: renew from the alert and the booking, Renew-by line on the booking, detail and pass (DR4-4A). B: staff renew for a customer (FR-TA-095a), renewal deadline setting per product. D: ending alerts from the reminder job every 5 minutes or less, with a lag alarm (eng review 6 T2) |
| 13–15 | **SSPL billing from the plan catalogue, operated by SSPL, and offer codes** | US-9.6, US-9.3, US-9.4, US-10.7, US-10.9 (attached by SSPL); new: plan catalogue, flags and settings; new: SSPL billing operations; new: status banner. US-9.1, US-9.2, US-9.8 and US-9.9 are Phase 2 as self-serve screens (00 §C27) | D: plan catalogue in the rate card version (FR-SA-020a), `usage_plan_enabled` and the other platform flags (FR-SA-041a), trial and billing settings (FR-SA-042), rate card with Fixed fees, allowances and slabs (plain editor with typed publish; drafts, diff and impact preview after launch, R3-C3), hold-and-alert for a missing plan period (R3-E1), metering jobs (daily counts), rating on the 1st for Fixed fees, message lines and offer code lines, invoices (server-meter slab rating and Usage-plan invoice lines wait until `usage_plan_enabled` is first turned on, R5-C1), offer codes in Super Admin with the discount line and monthly message credit inside the rating run (R4-3). A: tenant states, dunning, Restricted and Suspended moves, Active with no payment method on a 100% code and the reminders before it ends (R4-2). B: SSPL billing operations screens in Super Admin instead of the self-serve billing screens (FR-SA-060): activate a tenant on a plan, choose or switch its plan from the next 1st, record how it pays, attach an offer code, top up its wallet; the status banner in Tenant Admin with the payment link and "Contact Cowos" (FR-TA-184). Plan choice, the Billing page, plan switch, the wallet page and the offer code field are Phase 2. C: Restricted and suspended pages in the themes. D also: a paid wallet top-up link credits the wallet automatically [proposed] |
| 16 | **Super Admin and the marketing site** | US-10.2, US-10.3, US-10.5, US-10.6; new: verification flag | D: Super Admin tenant list, support grants, scorecard (cost view and business dashboard follow launch, R3-C2, R3-C5), `manual_verification_required` with go-live on the first publish when the automated checks pass and the manual queue when any check fails or can't run (FR-SA-010a). C: cowos.scrimpifysoftware.com pages, pricing page built from the plan catalogue (Usage plans only when the flag is on, plain words, no units or slab tables, FR-MW-013), demo form, help centre. A and B: gaps from earlier demos |
| 17–18 | **Three more themes and seat photos** | US-2.10, US-4.15, US-6.9 | C: themes Courtyard and Campus. D: theme Suite, a demo site per theme (FR-MW-007), Lighthouse and visual tests for all 5 themes. A: unit photos (UnitPhoto, copy on map publish, public photos endpoint) through the media pipeline. B: Photos in the builder panel and the Units list with bulk add, and the seat preview sheet in the picker (FR-BA-013b, shared SeatGrid) |
| 19 | **Feature freeze: finish and polish** | Rejected or carried-over stories | Everyone: fix what the owner rejected; re-check the v0.5 screen states, which were built in their own sprints (DR4-3A, R7-2); accessibility pass (axe + screen reader); performance budgets (NFR-PERF) |
| 20–21 | **Hardening** | none (launch gate, 12 §4.1) | Isolation suite on every endpoint, external pen test and fixes (the PDF worker included), backup restore drill, app server recovery and rebuild test, CA review of invoices (a ₹0 invoice with a discount line included, eng review 6 T4), counsel review of terms and policies |
| 22–23 | **First 3–5 real tenants on production** | none | Owners sign up themselves on SSPL offer codes, draw seat maps, take real bookings; the team fixes what they hit within a day |
| 24–25 | **Launch: 10 tenants live** | none | Launch checklist (12 §4.2) |

### 4a. What v0.5 added (re-estimated 2026-11-30)

The five v0.5 changes (00 §C15 to C19) are launch scope: the product owner decided on 2026-11-11 that Cowos launches only when every feature is complete, so none of them is on the cut list in §6. Effort comes from CEO review 4 (0I) plus the isolated PDF worker added by eng review 6 [estimated; re-measure after sprint 3]:

| Change | Stories | Developer-weeks [estimated] | A | B | C | D | Sprint |
|--------|---------|:-:|:-:|:-:|:-:|:-:|--------|
| C15 floors, floor plan, seat types and prices | US-4.10, US-4.11, US-6.5 | about 5 | 1.5 | 2 | 1.5 | | 8–10 |
| C15 safe PDF conversion (eng review 6 T3) | part of US-4.10 | about 1 | | | | 1 | 10 |
| C16 renewals, renewal hold, ending alerts | US-8.5, US-8.6 | about 2 | 1 | 0.25 | 0.5 | 0.5 | 12 |
| C17 amenity list | US-4.12 | under 1 | | 0.25 | 0.25 | | 11 |
| C18 check-in by QR or code inside a window | US-8.7 | about 1 | 0.25 | 0.5 | 0.25 | | 11 |
| C19 offer codes and message credit | US-10.9 | about 1 | 0.25 | 0.25 | | 0.5 | 13–15 |
| **Total** | 8 stories | **about 11** | 3 | 3.25 | 2.5 | 2 | |

About 11 developer-weeks spread over 4 developers is about 3 calendar weeks, so launch moves from week 20 to week 23 [estimated]. The three added weeks are: a third seat map week (C15), the renewals week (C16) and a third billing week for offer codes (C19). Check-in and amenities share week 11 with the front desk work, and the PDF worker runs beside the seat map weeks. Dev D carries the most work outside v0.5 (notifications, billing, Super Admin), so v0.5 gives D the least. Design time for the v0.5 screens is not in these figures (§5). The figures assume the pace this plan already assumes (P-R2-4: unproven), so the week-4 checkpoint, the re-plan after sprint 3 and the week-10 checkpoint (R7-1) apply to the new date too.

Definition of done for each v0.5 story (§8) also covers: the screen's loading, empty, error and partial states from Design Review 4 (DR4-3A) with their Playwright empty and error cases, built in the story's own sprint (eng review 7, R7-2); and the tests eng review 6 requires for that behaviour: the renewal hold race at the deadline with the expiry job stopped (eng review 6 T1), ending alerts on a fixed clock with the lag alarm (T2), the PDF worker refusing files over its time or memory limit while the API stays responsive (T3), and the price lookup's three levels plus one count query for a 3-floor location (T6). Also required by approved behaviour: QR and code check-in share one validator, so one test table drives both paths through the window edges and every refusal reason (FR-TA-096a); an offer code entered a sixth time in an hour is refused (R5-3); a 100% code tenant with no payment method moves to the trial-ended state on the day the free period ends, after the 30-day and 7-day reminders (R4-2); and a re-run of the monthly rating run applies the message credit once (R4-3).

### 4b. What v0.6 added (estimated 2026-12-07)

The three v0.6 changes (00 §C20 to C22) are launch scope: the product owner chose 5 themes at launch on 2026-12-07 (13 D18), and the 2026-11-11 rule that Cowos launches only when every feature is complete applies to them. The figures are estimates [estimated; re-measure after sprint 3]:

| Change | Stories | Developer-weeks [estimated] | A | B | C | D | Sprint |
|--------|---------|:-:|:-:|:-:|:-:|:-:|--------|
| C20 background colour, rebrand after publish, branding in the booking app | US-2.2, US-2.9 | about 1 | 0.25 | 0.5 | 0.25 | | 6 |
| C22 one booking app for every theme instead of a booking shell per theme | US-2.1 | about −0.5 (saves work) | | | −0.5 | | 6 |
| C22 theme registry and contract test | US-2.10 | about 0.5 | | | 0.5 | | 6 |
| C22 themes Courtyard, Campus and Suite, with a demo site each | US-2.10 | about 4 | | 0.25 | 2 | 1.75 | 17–18 |
| C21 seat and unit photos | US-4.15, US-6.9 | about 2 | 0.75 | 1.25 | | | 17–18 |
| **Total** | 3 new stories, 2 changed | **about 7** | 1 | 2 | 2.25 | 1.75 | |

Week 6 absorbs its share, because one booking app is less work than a booking shell per theme. The rest is a new two-week sprint after week 16, so launch moves from week 23 to week 25 [estimated] (13 OQ50, owner to confirm). The week-4 and week-10 checkpoints are unchanged. Designs for Courtyard, Campus and Suite and for the seat photo panel and sheet are needed by week 16 (§5); design time is not in these figures.

Definition of done for these stories also covers: the theme contract test passing on every registered theme (FR-TA-020a); booking app visual tests under sample brandings, a dark background colour included (FR-BA-045); a rollback that restores branding on both apps (US-2.9); no seat photo downloaded before a seat is opened (US-6.9); and a tenant isolation test for the UnitPhoto table.

### 4c. Pack v0.7 additions (2026-12-08)

The nine v0.7 changes (00 §C23 to C31) were decided by the product owner on 2026-12-08 (13 D20 to D25) and **CEO-reviewed (CEO review 5, scope reduction) and eng-reviewed (eng review 8) the same day**; design review of Revisions 3 to 5 is still open (13 OQ54). They add some launch work and take some out: the Tenant Admin leads pipeline and self-serve billing screens move to Phase 2 (D22), and SSPL operates billing from Super Admin instead; CEO review 5 then deferred three more items (below). Effort was re-estimated by eng review 8: **launch moves from week 25 to week 27 [estimated]** (13 OQ59; the owner still confirms OQ42, OQ50 and OQ59; re-check after Sprint 3).

| Change | What it adds or removes at launch | FRs | Stories | Developer-weeks | Sprint |
|--------|-----------------------------------|-----|---------|-----------------|--------|
| C23 plan catalogue, Usage plan flag, trial and billing settings | Adds: plans configured in Super Admin inside the rate card version; `usage_plan_enabled`; trial, reminder, suspension, due period, dunning, trial message cap and heavy-sender threshold as settings (the wallet floor and minimum top-up wait for OQ67); offer codes limited to chosen plans [proposed] | FR-SA-020a, FR-SA-041a, FR-SA-042, NFR-CFG-01 | new: plan catalogue, flags and settings | in the v0.7 total below (OQ59) | 13–15 (D) |
| C24 public pages without units | Changes: the pricing page shows plans in plain words, with no units, meters or slab tables, and no sample bills with units | FR-MW-013 | US-9.8 (pricing page part) | in the v0.7 total below (OQ59) | 16 (C) |
| C25 customer-specific promo codes | Adds: limit a promo code to named customers, "Give a promo code" on the profile, optional message to the customer [proposed] | FR-TA-150a | US-4.16 | in the v0.7 total below (OQ59) | 11 (B, A) |
| C28 self check-in at the door | Adds: self check-in per location by printed poster at launch (the door screen waits, R5-C3); "Check in at the door" on the pass and a check-in page in the booking app; method shown in Today, undo [proposed] | FR-TA-083, FR-TA-096b, FR-BA-048 | US-8.14, US-8.15 | in the v0.7 total below (OQ59) | 11 |
| C29 domains: two radio buttons | Changes: the domain screen has two choices, "Use a Cowos address" and "Use my own domain"; the booking placement choice is removed (addresses replaced by C31) | FR-TA-050, FR-TA-051, FR-TA-053, FR-EM-001 | US-3.3 | in the v0.7 total below (OQ59) | 7 |
| C31 all URLs on `scrimpifysoftware.com` | Changes: SSPL's apps on `cowos.scrimpifysoftware.com` (`admin.`, `ops.`, `api.`, `hooks.`); tenant sites on `<slug>.sites…` and booking apps on `<slug>.booking…` or `booking.<domain>`, with no `/book` path and a 301 from `/book/*`; `__Host-` cookies and CSRF and Origin checks everywhere; Public Suffix List entries; two environments, test and prod | FR-TA-050, FR-TA-051, FR-TA-053, FR-EM-001, FR-EM-004, FR-MW-012, FR-SA-041, NFR-SEC-07 | US-3.3 | in the v0.7 total below (OQ59) | 1 and 7 |
| C30 dedicated hosting and add-ons | Not launch scope: dedicated cells and the add-on prices are Phase 2 [assumed, OQ63]. At launch only the "Buy a domain" item leaves the plan (it was Phase 3); the infrastructure code keeps cells possible (NFR-MT-08) | FR-SA-020b, FR-SA-054, FR-TA-056, FR-TA-185 | US-10.19, US-10.20, US-9.12 (Phase 2) | not in launch | Phase 2 |
| C30 where tenants are asked | Adds at launch: the "Your web address" wizard step, the optional "Connect your own domain" checklist item, the "How to buy a domain" help article (no prices), the pricing-page line and the "We need dedicated hosting" demo-form checkbox with its Super Admin tag | FR-TA-001, FR-TA-002, FR-TA-050, FR-MW-008, FR-MW-010, FR-MW-013, FR-SA-057 | US-1.10, US-10.5 | in the v0.7 total below (OQ59) | 7 and 16 |
| C26 manual verification flag | Adds: `manual_verification_required`; with it off, go-live on the first publish when the automated checks pass; a failed or unavailable check goes to the manual queue | FR-SA-010a, FR-SA-041a | new: verification flag | in the v0.7 total below (OQ59) | 16 (D) |
| C27 SSPL operates billing at launch | Adds: SSPL billing operations in Super Admin (activate, choose or switch plan, record how the tenant pays, attach offer codes; no wallet top-up at launch, D27); the status banner in Tenant Admin; the read-only Enquiries list with email and WhatsApp alerts [proposed] | FR-SA-060, FR-TA-184 | new: SSPL billing operations; new: status banner; new: Enquiries list | in the v0.7 total below (OQ59) | 9 (A), 11 (B), 13–15 (B, D) |
| C27 leaves launch scope | Removes: leads pipeline and lead conversion, the "new leads" dashboard tile, the Billing page, payment methods, the usage alert setting, plan choice and switch, offer code entry in Tenant Admin. All move to Phase 2 | FR-TA-112, FR-TA-113, FR-TA-175, FR-TA-176, FR-TA-180, FR-TA-181, FR-TA-182, FR-TA-183 | US-7.3, US-9.1, US-9.2, US-9.8 and US-9.9 as self-serve screens, US-9.10, the Tenant Admin part of US-10.9 | in the cuts below (OQ59) | was 9 (A) and 13–15 (B) |

Metering (daily counts), the rate card, rating on the 1st for Fixed fees, message lines and offer code lines, invoices and dunning stay launch scope (D22, D27). Dev B's self-serve billing screens in weeks 13–15 are replaced by the SSPL billing operations screens and the status banner. Nothing here moves the week-4 or week-10 checkpoints. Designs for the SSPL operations screens, the status banner, the Enquiries list and the customer-specific promo code form are needed before their sprints (§5).

#### CEO review 5 cuts and the re-estimate (eng review 8, 2026-12-08)

The CEO review (scope reduction) deferred three items, each with the owner's answer on 2026-12-08, and added a trial message cap. All stay recorded in TODOS.md.

| Item | What leaves or arrives at launch | Decision | Developer-weeks [estimated] |
|------|----------------------------------|----------|------------------------------|
| R5-C1 server-meter rating | Slab rating of server units and Usage-plan invoice lines wait until `usage_plan_enabled` is first turned on; daily metering counts, message pricing, Fixed fee invoices, offer code lines and dunning stay. The flag is off and locked at launch (12 §4.2) | Q5, A | about -1 |
| R5-C2 prepaid wallet | Wallet (atomic debit, floor, minimum top-up, paid top-up link, zero-balance email fallback, SSPL top-up) leaves launch; messages are invoice lines at D7 slab prices; one heavy-sender alert setting | Q6, A; D27, ADR-0027 | about -1.5 |
| R5-C3 door screen | Self check-in by printed poster only; the door screen (device link, 30-second QR, offline message, device revoke) waits; US-8.14 and FR-TA-096b are poster only at launch | Q7, A | about -1 |
| R5-S1 trial message cap | `trial_message_cap_per_day` (SMS and WhatsApp, per-tenant override); past it non-OTP messages go by email for the rest of the IST day; SSPL alert at 80% and 100% once a day; three tests | Q8, A | about +0.5 |

**Re-estimate (OQ59).** v0.7 adds about 6 to 7 developer-weeks, the three cuts remove about 3 to 4 (the figures above), and the trial cap adds about 0.5: net about +3 developer-weeks. At the v0.6 ratio (7 developer-weeks moved launch by 2 calendar weeks), that is about +1 calendar week, to week 26. Eng review 8 adds two weeks of buffer because v0.7 was not estimated line by line, and Sprint 3 builds on Proposed decisions (13 OQ69): **launch is week 27 [estimated]**, owner to confirm (OQ42, OQ50, OQ59), re-checked after Sprint 3. The per-item figures are estimates; none has been measured.

Definition of done for these stories also covers: no public page renders units, meters or slab tables (FR-MW-013); with `usage_plan_enabled` off, no Usage-type plan is offered or assignable and metering still runs; a settings change never alters a running trial or an issued invoice [proposed]; a customer-specific code redeemed by any other customer gets the same message as an unknown code [proposed]; with `manual_verification_required` off, a failed or unavailable check sends the tenant to the manual queue; every SSPL billing action and every flag or settings change is audited (13 R41, R42); and tenant isolation tests for every new tenant table.

## 5. Things outside the code that set the date

| Item | Start | Needed by | Owner |
|------|-------|-----------|-------|
| Decisions D3, D5, D6 and D8–D15 confirmed (defaults otherwise); D6, D13 and D14 before Sprint 3 starts (2027-01-11), and the Public Suffix List requests for `sites.` and `booking.` filed now (13 OQ69, R40, R44) | Week 1 | End of week 1 | Product owner |
| Delegate the `cowos.`, `sites.` and `booking.` subzones of `scrimpifysoftware.com` to Route 53 in the prod account (D25) | Week 1 | Week 2 | Product owner and Dev D |
| Submit `sites.scrimpifysoftware.com` and `booking.scrimpifysoftware.com` to the Public Suffix List, with their `_psl` TXT records (inclusion takes weeks) | Week 1 | Week 22 (first real tenants) | Dev D |
| Razorpay Partner application (D3) | Week 1 | Week 20 (live payments) | Product owner |
| TRAI DLT registration and SMS templates (the "booking ending" alert template included) | Week 1 | Week 9 (test), week 22 (live) | Dev D |
| WhatsApp Business templates (the "booking ending" alert template included) | Week 2 | Week 9 (test), week 22 (live) | Dev D |
| SES production access | Week 2 | Week 4 | Dev D |
| Designs: themes Loft and Metro, seat map screens (DESIGN.md done 2026-11-30) | Week 1 | Weeks 6 and 8 | Designer |
| Designs for v0.6: the background colour in the branding editor; themes Courtyard, Campus and Suite; the seat photo panel and the seat preview sheet; font pairs checked (13 OQ52) | Week 4 | Week 6 (branding) and week 16 (themes, photos) | Designer |
| Designs for the v0.5 screens: floor tabs, type chips, line-up step, check-in screen, renewals, offer code (DR4 tokens) | Week 4 | Weeks 8 (seat map), 11 (check-in), 12 (renewals) and 13 (offer code) | Designer |
| 3 to 5 real floor plans from candidate tenants, traced by hand onto a grid (CEO review 4 T5) | Week 2 | Week 8 | Product owner |
| PDF library chosen and its licence recorded in 11 (eng review 6 T3) | Week 6 | Week 10 | Dev D |
| Pen test booked | Week 6 | Weeks 20–21 | Product owner |
| Counsel: terms, DPA, privacy and refund templates | Week 6 | Week 21 | Product owner |
| CA review of invoice and credit note formats, a ₹0 invoice with a discount line included (eng review 6 T4) | Week 10 | Week 21 | Product owner |
| Designs for v0.7: customer-specific promo code form and profile, Enquiries list, SSPL billing operations screens, plan catalogue and settings screens, status banner | Week 4 | Weeks 11 (promo codes, Enquiries) and 13 (Super Admin, banner) | Designer |
| Fixed plan fee, allowances and slab prices (OQ35, OQ21), entered as plans in the plan catalogue | Week 8 | Week 13 | Product owner |
| Launch value of `manual_verification_required` (OQ57) and whether `usage_plan_enabled` is on at launch | Week 8 | Week 16 | Product owner |
| Launch offer: 3 or 5 tenants, and the monthly message credit (OQ48) | Week 8 | Week 15 | Product owner |
| 10 launch tenants recruited | Week 4 | Week 22 | Product owner |

## 6. If we fall behind

Check progress every Friday against this plan, and hold the week-4 checkpoint (§1). If a sprint slips, cut in this order rather than moving the launch:
1. ~~"Last month on the other plan" comparison on the billing page → after launch.~~ No longer needed: the Billing page is Phase 2 since v0.7 (00 §C27).
2. Reports beyond the dashboard and CSV exports.
3. The third and later seat map templates (keep "Rows of desks" and "Blank").

The v0.5, v0.6 and v0.7 additions (§4a, §4b, §4c) are not on this list: the product owner decided on 2026-11-11 that Cowos launches only when every feature is complete. If that work slips, the launch week moves.

Already moved after launch by CEO review 3 (2026-11-05), see TODOS.md: SSPL cost view (R3-C2), rate card drafts, diff and impact preview (R3-C3), Today on the map and "Seat us together" (R3-C4), business dashboard (R3-C5).

Nothing on the production entry gate (12 §4.1) is ever cut.

## 7. Stories to write before their sprint

The pack has no stories yet for these P1 FRs. Write them, with Given/When/Then, the week before they are built:

| Sprint | Story to write | FRs |
|--------|----------------|-----|
| 2 | Invite my staff and give them a role | FR-TA-172 |
| 4 | Show my desk pass at the door | FR-BA-037, FR-BA-019 |
| 8 | Choose which messages customers get | FR-TA-170, FR-TA-171 |
| 9 | See the enquiries that came in (v0.7) | FR-TA-184 [proposed], 00 §C27 |
| 11 | See my day on the dashboard | FR-TA-173 |
| 13 | Configure plans, the Usage plan flag and trial and billing settings (v0.7) | FR-SA-020a, FR-SA-041a, FR-SA-042, NFR-CFG-01 |
| 13 | Operate a tenant's billing as SSPL: activate, choose or switch plan, record how it pays, attach an offer code (v0.7; no wallet top-up at launch, D27) | FR-SA-060, FR-PL-062 |
| 13 | See what needs action and pay from the status banner (v0.7) | FR-TA-184 |
| 16 | Let a tenant go live without manual review when its checks pass (v0.7) | FR-SA-010a, FR-SA-041a |

Skip a v0.7 row if 05 already has a story for it.

## 8. Week 1 checklist (Sprint 0)

- Repository layout (one monorepo):
  - `api/`: ASP.NET Core (.NET 10 LTS) modular monolith with one module per area in 08 (Tenancy, Sites, Inventory, Booking, Payments, Invoicing, Crm, Notifications, PlatformBilling, PlatformAdmin) and a Hangfire worker host.
  - `web/` (pnpm workspace): `apps/tenant-admin`, `apps/booking-app`, `apps/super-admin`, `apps/marketing`, `apps/renderer`, `packages/ui`, `packages/api-client` (generated from OpenAPI), `packages/themes`.
  - `infra/` (Terraform) and `e2e/` (Playwright).
- `CLAUDE.md` in the code repo: stack, module rules, "tests first from acceptance criteria", RLS rules (R3), naming, how to run tests. Every Claude Code session reads it.
- CI on every pull request: build, unit tests, integration tests on real PostgreSQL (Testcontainers), the tenant isolation suite, lint and type-check. Merge to `main` deploys to test.
- Definition of done for a story: every acceptance criterion has a test that failed before the code existed; CI green; reviewed by a second developer; deployed to test; accepted by the product owner at the Friday demo.

## 9. Stories by app (where each app's work is)

| App | Stories |
|-----|---------|
| Platform core (API) | All stories touch it; isolation and state rules in US-1.1, US-9.3, US-9.4 |
| Marketing site | US-1.1 (sign-up), US-9.8 (pricing page), US-10.5 (demo form) |
| Tenant Admin | US-1.2–1.4, US-2.1–2.4, US-3.1–3.3, US-4.1–4.7, US-4.9–4.12 (US-4.8 after launch), US-4.16 (customer-specific promo codes), US-5.1–5.4, US-8.2–8.5 (staff renew), US-8.7, US-12.2, the status banner and Enquiries list (v0.7). Phase 2 since v0.7 (00 §C27): US-7.3, US-9.1, US-9.2, US-9.7 (any wallet page; messages are on the invoice at launch), US-9.8, US-9.9, US-9.10, US-10.9 (offer code on Billing) |
| Tenant website | US-2.1–2.4, US-3.1–3.3, US-9.3 (Restricted CTAs) |
| Booking app | US-4.12 (amenities), US-6.1–6.5, US-7.1, US-7.2, US-8.1, US-8.4–8.7, US-11.1, US-12.1 |
| Super Admin | US-10.1–10.3, US-10.5–10.7, US-10.9 (offer codes), US-9.4 (US-10.8 after launch); v0.7: plan catalogue, flags and settings, SSPL billing operations, verification flag |
