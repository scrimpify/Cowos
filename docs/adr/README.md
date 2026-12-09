# Architecture Decision Records

Each significant decision about Cowos (product model, architecture, technology, hosting) gets one Architecture Decision Record (ADR) here: why it was needed, the options considered, what was chosen and what follows from it.

## Rules

- **One decision per file**, named `NNNN-short-title.md`, using [template.md](template.md).
- **Numbers match the decision log.** ADR-0001 to ADR-0027 are decisions D1 to D27 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md). A new decision takes the next number for both: D20 is ADR-0020.
- **Status:** Proposed (recommended, not approved), Accepted (approved by the product owner), Superseded by ADR-NNNN, or Deprecated. An Accepted ADR that a later one changes in part stays Accepted and gets an "Amended by ADR-NNNN" line; the new ADR says "Amends ADR-NNNN". Only the product owner moves an ADR from Proposed to Accepted.
- **An Accepted ADR is not rewritten.** To change a decision, write a new ADR that supersedes it, and set the old one to "Superseded by ADR-NNNN". Typos and broken links may be fixed in place.
- **Record the decision when it is made**, in the same commit as the pack change it causes. Update the row in pack 13 §3 and the index below in that commit.
- The pack 13 §3 table stays as the one-line summary of every decision; the ADR is the full record.
- Design review decisions (1A to 33A and the review ledgers in the [design doc](../designs/cowos-platform-v1.md)) stay in the design doc. Raise one to an ADR only if it changes the architecture or the product model.

## Index

| ADR | Decision | Status | Date |
|-----|----------|--------|------|
| [0001](0001-commercial-model.md) | Commercial model: Fixed or Usage plan, 0% commission (amended by 0020) | Accepted | 2026-11-04 |
| [0002](0002-hosting-model.md) | Hosting: one shared app server and managed PostgreSQL (amended by 0024) | Accepted | 2026-11-04 |
| [0003](0003-payment-model.md) | Payments: tenant's own Razorpay account through OAuth | Proposed | 2026-10-30 |
| [0004](0004-domain-structure.md) | Domains: `<slug>.cowos.in` with `/book`; admin on a separate domain | Superseded by 0025 | 2026-12-08 |
| [0005](0005-badge-text.md) | Badge text: "Powered by Cowos" | Proposed | 2026-10-30 |
| [0006](0006-multi-tenancy-database.md) | Multi-tenancy: shared schema with row-level security | Proposed | 2026-10-30 |
| [0007](0007-messaging-pricing.md) | Messaging pricing: slab prices per channel from the wallet (amended by 0027) | Accepted | 2026-12-08 |
| [0008](0008-refunds-of-sspl-charges.md) | Refunds of SSPL charges | Proposed | 2026-10-30 |
| [0009](0009-builder-approach.md) | Website builder: themes and sections | Proposed | 2026-10-30 |
| [0010](0010-website-rendering.md) | Website rendering: pre-render at publish | Proposed | 2026-10-30 |
| [0011](0011-mobile-strategy.md) | Mobile: PWA in Phase 2 | Proposed | 2026-10-30 |
| [0012](0012-first-publish-approval.md) | Approval of the first publish only | Proposed | 2026-10-30 |
| [0013](0013-background-jobs.md) | Background jobs: Hangfire on PostgreSQL | Proposed | 2026-10-30 |
| [0014](0014-auth-server.md) | Auth: ASP.NET Identity and OpenIddict | Proposed | 2026-10-30 |
| [0015](0015-custom-domain-edge.md) | Custom-domain edge: CloudFront SaaS Manager | Proposed | 2026-10-30 |
| [0016](0016-trial-publish.md) | Trial tenants may publish on their subdomain | Superseded by 0026 | 2026-12-08 |
| [0017](0017-application-logging.md) | Application logs in self-hosted Seq | Accepted | 2026-12-04 |
| [0018](0018-website-themes-at-launch.md) | Five website themes at launch | Accepted | 2026-12-07 |
| [0019](0019-booking-app-look.md) | One booking app structure with tenant branding and fonts | Accepted | 2026-12-07 |
| [0020](0020-plan-catalogue-and-commercial-settings.md) | Plan catalogue and commercial settings; Usage plan behind a flag | Accepted | 2026-12-08 |
| [0021](0021-usage-price-on-public-sites.md) | Public sites show the Usage plan without units or slabs | Accepted | 2026-12-08 |
| [0022](0022-billing-operated-by-sspl-at-launch.md) | Leads, plans and billing in Tenant Admin in Phase 2; SSPL bills at launch | Accepted | 2026-12-08 |
| [0023](0023-manual-verification-feature-flag.md) | Manual verification of new tenants behind a feature flag | Accepted | 2026-12-08 |
| [0024](0024-dedicated-hosting-add-on.md) | Dedicated hosting as a priced add-on; tenants buy their own domains | Accepted | 2026-12-08 |
| [0025](0025-urls-on-scrimpifysoftware-com.md) | All URLs on `scrimpifysoftware.com`: apps under `cowos.`, tenants under `sites.` and `booking.`, an `api.` host, test and prod (supersedes 0004) | Accepted | 2026-12-08 |
| [0026](0026-trial-milestone-and-grace-period.md) | A trial is the full product until a booking or day milestone, then a grace period (supersedes 0016) | Accepted | 2026-12-08 |
| [0027](0027-messages-billed-on-the-invoice.md) | Messages are billed on the monthly invoice at launch; the prepaid wallet waits for OQ67 (amends 0007) | Accepted | 2026-12-08 |
