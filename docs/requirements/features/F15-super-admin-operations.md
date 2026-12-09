# F15 · Super Admin operations

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

SSPL staff sign-in, the tenant list and detail, demo requests, support tools, platform settings and feature flags, monitoring and the business dashboard.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Super Admin (was 04 §7)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-SA-001 | Login via SSO (Google Workspace or Entra ID) with MFA; access restricted to SSPL IP ranges / VPN. | M | P1 |
| FR-SA-002 | Tenant list: search, filters (status: trial, active, past due, restricted, suspended, cancelled; city; created date), key metrics per tenant (bookings 30d, last login, publish status). There is no plan filter (D1). | M | P1 |
| FR-SA-003 | Tenant detail: profile, KYC status, trial end date, month-to-date units per meter, server invoices and billing history, wallet balance and transactions, domains and SSL status, published versions, staff users, support grants, notes, audit log. | M | P1 |
| FR-SA-011 | Unpublish, suspend or reinstate a tenant with reason (content violation, fraud, legal request); tenant notified; action audited. Suspend and reinstate raise one TenantStateChanged event that triggers the data-refresh render in FR-PL-012 at launch: the site shows the suspended page (FR-TW-012) within about 2 minutes, and reinstate restores the normal site. Owner publish is blocked while Suspended. A second suspend is a no-op. Suspending during first-publish review pauses the review; reinstate resumes it (CEO-A1). Suspend and reinstate are the only manual state changes in Super Admin; moves into Trial, Active, PastDue and Restricted come from sign-up, payment-method and dunning events (FR-PL-062, FR-PL-063). **Changed v0.7 (00 §C27):** at launch the move from Trial or TrialEnded to Active is also made in Super Admin, by SSPL's activation action (FR-SA-060). | M | P1 |
| FR-SA-030 | Support tools: request support grant, view tenant admin as tenant (read-only by default) within a grant, with a persistent banner and full audit. | M | P1 |
| FR-SA-031 | Ticketing: integrate with a help desk (e.g. Freshdesk/Zoho Desk) or a built-in simple ticket list. | S | P1 |
| FR-SA-041 | Platform settings: notification providers and credentials, SMS DLT templates and IDs, WhatsApp templates, reserved slugs, blocked words list, feature flags. **Changed v0.7 (00 §C31):** the reserved slugs, which can't be tenant slugs, include `www`, `test`, `app`, `api`, `admin`, `ops`, `hooks`, `mail`, `notify`, `edge`, `cdn`, `media`, `static`, `status`, `help`, `blog`, `support`, `book`, `booking`, `sites`, `cowos`, `scrimpify` and similar. **Changed v0.7 (00 §C23):** feature flags are platform-wide, with a per-tenant override where the flag allows one (FR-SA-041a); commercial settings are FR-SA-042. | M | P1 |
| FR-SA-041a | **Added v0.7 (00 §C23, §C26, 13 D20, D23).** Platform feature flags, set in Super Admin, each with a platform-wide value and, where the flag allows one, a per-tenant override. Every change is audited. (1) `usage_plan_enabled` (platform-wide): off means no Usage-type plan is shown on the pricing page (FR-MW-013) or offered to a tenant, and SSPL can't assign one; tenants already on a Usage plan stay on it until moved [proposed]. Metering keeps running for every tenant either way, because it feeds the SSPL cost view and the usage alerts (Pricing Rule #10). (2) `manual_verification_required`: on means a tenant's first publish goes to SSPL's review queue (FR-SA-010, D12); off means it goes live once the business details are in and the automated checks pass (FR-SA-010a). Per-tenant override [proposed]: SSPL can require manual review for one tenant when the flag is off. Turning it on or off does not affect tenants already waiting in the queue [proposed]. Its value at launch is set by the product owner; the pack assumes on (13 OQ57). | M | P1 |
| FR-SA-050 | Monitoring: platform health (API error rate, latency, queue depth, failed jobs, webhook failures, DNS/SSL issues by tenant), links to Seq logs and CloudWatch/Grafana dashboards. | M | P1 |
| FR-SA-051 | Business dashboard: sign-ups, trials, conversions to Active, monthly billed revenue (server invoices and wallet debits), churn, referrals by source/tenant, and cost recovery: billed revenue against production AWS and messaging-provider cost per month from the cost view (FR-SA-022), with SSPL's other costs (test environment, team) alongside (G3, CEO-A5). The tenant scorecard (FR-SA-058) measures booking success (CEO-A4). | S | P1, launch + about 4 weeks (CEO review 3, R3-C5) |
| FR-SA-052 | Tenant deletion workflow with two-person approval and retention-aware purge. | M | P1 |
| FR-SA-053 | Global announcements to tenants (admin banner + email). | S | P2 |
| FR-SA-055 | Tenants area: the tenant list (FR-SA-002) plus two tabs, Demo requests (FR-SA-057) and Tenant scorecard (FR-SA-058). Built with the DESIGN.md tokens and the state copy in FR-SA-057 and 058 (U1). | M | P1 |
| FR-SA-056 | Removed in v0.3 (pilot programme removed: no Create pilot tenant, Owner invite by SSPL or pre-handover setup grant; Owners sign up self-serve and SSPL helps only through Owner-approved grants, FR-SA-030, Pricing Rule #9). | – | – |
| FR-SA-057 | Demo requests: list of requests from the marketing site's (cowos.scrimpifysoftware.com) "Book a demo" form (FR-MW-008) with status, a badge when the email to sales failed, and "No demo requests yet" when empty. Requests are kept for 12 months (CEO-A2). **Changed v0.7 (00 §C30):** a request with "We need dedicated hosting" ticked carries a "Dedicated hosting" tag, and the list can be filtered by it; dedicated hosting requests from Tenant Admin (FR-TA-185, Phase 2) appear in the same list with the tenant linked. | M | P1 |
| FR-SA-058 | Tenant scorecard: per live tenant per month, paid online bookings (customer-made in the booking app, payment captured, not fully refunded; staff-created and offline bookings excluded), cancellations and first publish date. Each paid online booking counts in the month its payment was captured, in Asia/Kolkata time; a later full refund removes it from that month and past months recompute; the page shows "as of <time>" and labels the current month "in progress" (R20). Roll-up: tenants live, tenants at ≥10 this month and their share of active tenants (G2), tenants with 3 consecutive months at ≥10, and expansion gate met yes/no (10 tenants in the beachhead city at ≥10 for 3 consecutive months). CSV export (CEO-A4). | M | P1 |

### Platform services (was 04 §8)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-PL-061 | Feature flags (FR-SA-041, FR-SA-041a) evaluated server-side. **Changed v0.7 (00 §C23, §C26):** a flag has a platform-wide value and, where the flag allows one, a per-tenant override that wins for that tenant; flag changes take effect without a deploy and are audited (NFR-CFG-01). Flags never gate features by plan. There are no plan limits or paid tiers: plans differ only in price and every tenant gets every feature (D1, D20, Pricing Rule #2). | M | P1 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E10 · Super Admin and support -->
**US-10.2 Support access with consent** (FR-SA-030, FR-TA-177)
As a support executive, I want temporary access to a tenant's admin so that I can fix their configuration.
- **Given** a ticket from Workloft, **when** I request read-only access for 4 hours, **then** Workloft's Owner gets an approval request in-app and by email.
- **Given** the Owner approves, **when** I open their admin, **then** a banner reads "Viewing as SSPL Support (Divya), expires 15:40", customer phone numbers are masked unless write access was granted, and every page view is in both audit logs.
- **Given** the grant expires, **when** I click anything, **then** I'm returned to the Super Admin portal.

<!-- E10 · Super Admin and support -->
**US-10.3 Suspend a fraudulent tenant** (FR-SA-011, FR-PL-010, FR-PL-012, FR-TW-012)
As a Super Admin, I want to take down a site that is collecting money fraudulently so that customers are protected.
- **Given** a verified fraud report, **when** I suspend the tenant with reason "Fraud", **then** within about 2 minutes the website shows the suspended page in the tenant's theme ("Online booking is temporarily unavailable" with the tenant's contact details), new payments can't start, the tenant is notified, and the action is logged with my identity (10A, CEO-A1).
- **Given** the owner's publish was rendering when I suspended, **when** that render finishes, **then** it is discarded and the suspended page stays live; the owner's next publish attempt is rejected while Suspended (CEO-A1).
- **Given** the issue is resolved, **when** I reinstate the tenant, **then** the normal site is restored within about 2 minutes.

<!-- E10 · Super Admin and support -->
**US-10.4** Removed in v0.3 (Create pilot tenant, Owner invite by SSPL and the pre-handover setup grant removed with the pilot programme; Owners sign up self-serve, US-1.1, Pricing Rule #9).

<!-- E10 · Super Admin and support -->
**US-10.5 Triage demo requests** (FR-MW-008, FR-SA-055, FR-SA-057)
As SSPL sales, I want every demo request saved where I can see it so that no owner is lost.
- **Given** an owner submits the Book a demo form, **when** the email to sales fails, **then** the request is still in Tenants → Demo requests with an "Email to sales failed" badge (CEO-A2).
- **Given** a bot fills the hidden honeypot field, or the same IP sends a 6th request within an hour, **when** it submits, **then** it is rejected and nothing is saved.
- **Given** a message contains `<script>`, **when** I open the request, **then** it shows as plain text.
- **Given** an owner ticks "We need dedicated hosting" (v0.7, C30), **when** I open Demo requests, **then** the request has a "Dedicated hosting" tag and I can filter the list by it.

<!-- E10 · Super Admin and support -->
**US-10.6 Track tenant success** (FR-SA-058)
As SSPL, I want each live tenant's paid online bookings per month so that I know whether the success criteria and the expansion gate are met.
- **Given** a tenant had 12 customer-made online bookings paid in March, of which 1 was later fully refunded, plus 2 staff-created bookings, **when** I open the tenant scorecard, **then** March shows 11 for that tenant.
- **Given** a payment captured at 00:01 IST on 1 April, **when** the scorecard counts it, **then** it counts in April, not March (R20).
- **Given** 10 tenants in the beachhead city have had 10 or more paid online bookings in each of the last 3 months, **when** I open the roll-up, **then** "Expansion gate met" shows yes, and I can export the scorecard as CSV (CEO-A4).
- **Given** 30 active tenants, 18 of them at 10 or more paid online bookings this month, **when** I open the roll-up, **then** it shows 60% of active tenants at 10 or more (G2).

<!-- E10 · Super Admin and support -->
**US-10.10 Sign in as SSPL staff** (FR-SA-001) · **Draft, not approved**
As SSPL staff, I want to sign in with my work account so that no extra password exists to leak.
- **Given** my SSPL Google or Entra account with MFA, **when** I sign in from an allowed network, **then** I get my role's access.
- **Given** a network that isn't allowed, **when** I try, **then** I'm refused.

<!-- E10 · Super Admin and support -->
**US-10.11 Find a tenant and see everything about it** (FR-SA-002, FR-SA-003) · **Draft, not approved**
As SSPL staff, I want to search tenants and open one so that I can help quickly.
- **Given** many tenants, **when** I filter by status and city, **then** each shows bookings in 30 days, last sign-in and publish status.
- **Given** a tenant, **when** I open it, **then** I see profile, KYC, trial end, usage, invoices, wallet, domains, versions, staff, support grants, notes and audit log.

<!-- E10 · Super Admin and support -->
**US-10.13 Run the platform** (FR-SA-040, 041, 050, FR-PL-061) · **Draft, not approved**
As a Super Admin, I want themes, settings and health in one place so that I can operate without a deploy.
- **Given** a new theme that hasn't passed its checks, **when** tenants browse themes, **then** it isn't listed.
- **Given** I add a reserved slug, **when** someone signs up with it, **then** it is refused.
- **Given** failed jobs or a tenant's certificate problem, **when** I open monitoring, **then** I see it.

<!-- E10 · Super Admin and support -->
**US-10.14 Handle support tickets** (FR-SA-031 S) · **Draft, not approved**
As SSPL support, I want tenant tickets in a list so that none is lost.
- **Given** an owner creates a ticket, **when** I open support, **then** it is listed with its tenant and status, and my reply reaches the owner.
## Related

- Changes: [C23](../changes/C23-plans-trial-and-offers-are-configuration-and.md), [C26](../changes/C26-sspl-s-manual-verification-of-a-new.md), [C27](../changes/C27-leads-plans-and-billing-in-tenant-admin.md), [C30](../changes/C30-dedicated-hosting-for-a-tenant-that-asks.md), [C31](../changes/C31-all-urls-on-scrimpifysoftware-com.md)
- Non-functional requirements (in [07](../07-non-functional-requirements.md)): NFR-CFG-01
