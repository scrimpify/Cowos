# Cowos

Website + booking app platform for coworking spaces, by SSPL.

- Requirements: [docs/requirements](docs/requirements/README.md)
- Picking this up? Start with the project status below and the [sprint calendar](docs/sprints/README.md)

<!-- status:start -->
## Project status

> Generated from `main` by `scripts/readme-status.mjs` on every push. Last change: 2026-12-08 (985cce8). Don't edit this section: change [BACKLOG.md](docs/BACKLOG.md), the [sprints](docs/sprints/README.md), the [ADRs](docs/adr/README.md) or the [requirements pack](docs/requirements/README.md) instead.

### Where we are

- **Next sprint:** [Sprint 1](docs/sprints/sprint-01/README.md), 2026-12-14 to 2026-12-25: Prototypes: Tenant Admin and the booking app ([all sprints](docs/sprints/README.md)).
- **Requirements pack:** v0.7 (draft, 2026-12-08).
- **Stories:** 100 for launch and 9 for Phase 2. Done 0, in progress 0, not started 109. Approved 63, waiting for approval 46.
- **Decisions:** 14 decided, 11 still proposed.
- **Open questions:** 55 of 69 not yet answered ([pack 13](docs/requirements/13-risks-open-questions-decisions.md)).

| Setup | Status |
|-------|--------|
| Prototypes of every app (owner's request, 2026-12-08) | Not started; Sprints 1–2 ([sprints](docs/sprints/README.md)) |
| Foundations: skeleton apps, tenant isolation, sign-in, background worker, infrastructure code | Not started (a first attempt was abandoned on 2026-12-08; tag `archive/sprint-0-code`) |
| Logging to Seq with masking (D17) | Not started |
| AWS account and first test deploy | Waiting on the product owner |

### Done so far

**Latest requirements changes (pack v0.7):**

- C23 (2026-12-08): Plans, trial and offers are configuration, and the Usage plan is behind a feature flag
- C24 (2026-12-08): Public sites show the Usage plan without its units
- C25 (2026-12-08): Promo codes for a particular customer
- C26 (2026-12-08): SSPL's manual verification of a new tenant is behind a feature flag
- C27 (2026-12-08): Leads, plans and billing in Tenant Admin move to Phase 2; SSPL bills tenants from Super Admin at launch
- C28 (2026-12-08): Customers check themselves in by scanning a QR at the door
- C29 (2026-12-08): Domains: two choices in Tenant Admin, and Cowos addresses on `cowos.in`
- C30 (2026-12-08): Dedicated hosting for a tenant that asks for it, and tenants buy their own domains
- C31 (2026-12-08): All URLs on `scrimpifysoftware.com`, booking and admin as subdomains, a public API host, test and prod
- C32 (2026-12-08): The trial is the full product until a booking or day milestone, then a grace period

**Decisions made:**

| ADR | Decision | Date |
|-----|----------|------|
| [0001](docs/adr/0001-commercial-model.md) | Commercial model: Fixed or Usage plan, 0% commission (amended by 0020) | 2026-11-04 |
| [0002](docs/adr/0002-hosting-model.md) | Hosting: one shared app server and managed PostgreSQL (amended by 0024) | 2026-11-04 |
| [0007](docs/adr/0007-messaging-pricing.md) | Messaging pricing: slab prices per channel from the wallet (amended by 0027) | 2026-12-08 |
| [0017](docs/adr/0017-application-logging.md) | Application logs in self-hosted Seq | 2026-12-04 |
| [0018](docs/adr/0018-website-themes-at-launch.md) | Five website themes at launch | 2026-12-07 |
| [0019](docs/adr/0019-booking-app-look.md) | One booking app structure with tenant branding and fonts | 2026-12-07 |
| [0020](docs/adr/0020-plan-catalogue-and-commercial-settings.md) | Plan catalogue and commercial settings; Usage plan behind a flag | 2026-12-08 |
| [0021](docs/adr/0021-usage-price-on-public-sites.md) | Public sites show the Usage plan without units or slabs | 2026-12-08 |
| [0022](docs/adr/0022-billing-operated-by-sspl-at-launch.md) | Leads, plans and billing in Tenant Admin in Phase 2; SSPL bills at launch | 2026-12-08 |
| [0023](docs/adr/0023-manual-verification-feature-flag.md) | Manual verification of new tenants behind a feature flag | 2026-12-08 |
| [0024](docs/adr/0024-dedicated-hosting-add-on.md) | Dedicated hosting as a priced add-on; tenants buy their own domains | 2026-12-08 |
| [0025](docs/adr/0025-urls-on-scrimpifysoftware-com.md) | All URLs on `scrimpifysoftware.com`: apps under `cowos.`, tenants under `sites.` and `booking.`, an `api.` host, test and prod (supersedes 0004) | 2026-12-08 |
| [0026](docs/adr/0026-trial-milestone-and-grace-period.md) | A trial is the full product until a booking or day milestone, then a grace period (supersedes 0016) | 2026-12-08 |
| [0027](docs/adr/0027-messages-billed-on-the-invoice.md) | Messages are billed on the monthly invoice at launch; the prepaid wallet waits for OQ67 (amends 0007) | 2026-12-08 |

**Recent changes on `main`:**

- 2026-12-08 `985cce8` Record the trial milestone decision (D26, C32) and answer OQ65, OQ66
- 2026-12-08 `c44f771` Add host-only cookies to Sprint 3
- 2026-12-08 `e527637` Add the test certificates to Sprint 3
- 2026-12-08 `ca8b3cc` Fix two broken links
- 2026-12-08 `80b5b2a` Move every Cowos URL to scrimpifysoftware.com (D25, C31)
- 2026-12-08 `6122388` Archive HANDOFF.md
- 2026-12-08 `776981f` Add the plan for every sprint, 2 to 15
- 2026-12-08 `60e93a8` Give each sprint its own folder
- 2026-12-08 `4106fc7` Plan the work in 2-week sprints
- 2026-12-08 `f4d11a5` Point the sprint plan at the feature documents

### What comes next

**Sprints** (2 weeks each, from [docs/sprints](docs/sprints/README.md)):

| Sprint | Dates | Goal | Status |
|:------:|-------|------|--------|
| [Sprint 1](docs/sprints/sprint-01/README.md) | 2026-12-14 to 2026-12-25 | Prototypes: Tenant Admin and the booking app | Planned |
| [Sprint 2](docs/sprints/sprint-02/README.md) | 2026-12-28 to 2027-01-08 | Prototypes: tenant website themes, marketing site and Super Admin; owner signs off all prototypes | Planned |
| [Sprint 3](docs/sprints/sprint-03/README.md) | 2027-01-11 to 2027-01-22 | Foundations, and an owner can sign up and set up the business (plan weeks 1–2) | Planned |
| [Sprint 4](docs/sprints/sprint-04/README.md) | 2027-01-25 to 2027-02-05 | The owner lists what they sell, and the first paid booking end to end (weeks 3–4, **checkpoint**) | Planned |

**Next stories to build** (from [BACKLOG.md](docs/BACKLOG.md)):

| # | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 1 | US-1.1 | Sign up and start a trial | Approved | Not started |
| 2 | US-1.2 | Choose my goal | Approved | Not started |
| 3 | US-1.3 | Enter business details with GSTIN | Approved | Not started |
| 4 | US-1.4 | Resume onboarding later | Approved | Not started |
| 5 | US-1.6 | Invite my staff and give them a role | Draft | Not started |
| 6 | US-1.7 | Set my location and try with sample inventory | Draft | Not started |
| 7 | US-8.13 | See who changed what | Draft | Not started |
| 8 | US-2.8 | Upload photos that load fast | Draft | Not started |

**Waiting for the product owner's approval:** US-1.6, US-1.7, US-8.13, US-2.8, US-4.13, US-6.7, US-6.6, US-5.5, US-5.6, US-5.7, US-6.8, US-2.9, US-2.5, US-2.6, US-2.7, US-4.14, US-10.10, US-10.17, US-3.4, US-3.5, US-3.6, US-8.8, US-7.4, US-8.10, US-8.11, US-8.12, US-4.16, US-8.9, US-10.15, US-10.16, US-10.18, US-9.11, US-10.11, US-10.12, US-10.13, US-10.14, US-1.8, US-1.9, US-2.10, US-4.15, US-6.9, US-10.20, US-10.21, US-9.10, US-10.19, US-10.20.

**Decisions still proposed:** [0003](docs/adr/0003-payment-model.md) Payments: tenant's own Razorpay account through OAuth; [0005](docs/adr/0005-badge-text.md) Badge text: "Powered by Cowos"; [0006](docs/adr/0006-multi-tenancy-database.md) Multi-tenancy: shared schema with row-level security; [0008](docs/adr/0008-refunds-of-sspl-charges.md) Refunds of SSPL charges; [0009](docs/adr/0009-builder-approach.md) Website builder: themes and sections; [0010](docs/adr/0010-website-rendering.md) Website rendering: pre-render at publish; [0011](docs/adr/0011-mobile-strategy.md) Mobile: PWA in Phase 2; [0012](docs/adr/0012-first-publish-approval.md) Approval of the first publish only; [0013](docs/adr/0013-background-jobs.md) Background jobs: Hangfire on PostgreSQL; [0014](docs/adr/0014-auth-server.md) Auth: ASP.NET Identity and OpenIddict; [0015](docs/adr/0015-custom-domain-edge.md) Custom-domain edge: CloudFront SaaS Manager.

**Phase 2:** US-7.3 Work the lead pipeline; US-9.1 Add a payment method to go Active; US-9.8 Choose the Fixed plan; US-9.9 Switch plans; US-9.2 Transparent billing page; US-9.10 Be warned about rising usage; US-10.19 Price dedicated hosting and custom domains as add-ons; US-10.20 Move a tenant to dedicated hosting; US-9.12 Ask for dedicated hosting.
<!-- status:end -->
