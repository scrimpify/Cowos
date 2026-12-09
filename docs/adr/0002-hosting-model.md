# ADR-0002: Host every tenant on one shared app server with managed PostgreSQL, hybrid-ready

- **Status:** Accepted
- **Date:** 2026-11-04
- **Decided by:** product owner (SSPL)
- **Decision log:** D2 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Done
- **Amended by:** [ADR-0024](0024-dedicated-hosting-add-on.md) (2026-12-08): from Phase 2 a tenant that asks gets a dedicated cell, charged as a monthly add-on

## Context

- The brief's initial idea was one EC2 instance per tenant. It asked for a comparison with a shared multi-tenant deployment and a hybrid, covering cost, scalability, isolation, security, deployment and operations ([brief §6](../original-brief.md)).
- One server per tenant is fine for 5 tenants, painful at 50 and unworkable at 500: every deploy, OS patch, .NET update, certificate, log pipeline and backup is multiplied by the tenant count, and most tenants sit below 2% CPU ([00 §C2](../requirements/00-start-here.md)).
- The pack expects 50 to 150 tenants in year 1 and 500 to 1,500 by year 3 (00 Q6).
- The team is small and uses Claude Code (R22, [14](../requirements/14-build-plan.md)).

## Options considered

Rough ap-south-1 figures from 00 §C2 (Oct 2026, to be validated with the AWS Pricing Calculator):

1. **(a) EC2 per tenant (silo).** About ₹2,500 to ₹4,000 per small tenant per month. Pros: strong isolation, one tenant's failure stays alone, no noisy neighbour. Cons: N deploys per release and version drift, heavy operations, patch lag across many servers (R2).
2. **(b) Shared multi-tenant pool.** About ₹100 to ₹400 per small tenant per month at 200+ tenants, on a base of about ₹25,000 to ₹45,000 a month. Pros: one deploy, light operations, onboarding in seconds. Cons: logical isolation only (tenant ID and Row-Level Security), noisy neighbour risk, and on one app server a single point of failure for admin and booking.
3. **(c) Hybrid.** Pool by default, a dedicated cell for large tenants. Pros: strong isolation where needed. Cons: the pool's costs plus each silo stack; how a silo cell is charged is open (OQ20).

Within (b), the v0.2 design ran the services as containers on ECS Fargate. The owner's revision of 2026-11-04 replaced them with one app server ([design doc, "What the revision replaces"](../designs/cowos-platform-v1.md)). The cost figures in (b) were estimated for the container design and need re-checking for one app server (00 §C2).

## Decision

(b) on one app server, built so (c) is possible later ([00 §C2](../requirements/00-start-here.md), [Pricing Rule #11](../designs/cowos-platform-v1.md)):

- One app server (EC2) runs every tenant's API (modular monolith), the admin portals, the booking app, the background worker and the site renderer, with automatic instance recovery, an infrastructure-as-code rebuild path and health alarms.
- Managed PostgreSQL (RDS) with backups and point-in-time recovery; shared schema with `tenant_id` and Row-Level Security.
- Tenant websites are pre-rendered static files on S3 + CloudFront.
- A tenant catalog maps each tenant to a cell; in v1 every tenant is in `pool-1`, and a dedicated tenant can get its own cell later with no code change.

Why: it is the cheapest per tenant and the lightest to operate (00 §C2 table). The design doc records that one app server keeps hosting cost low but makes it a single point of failure ([Recommended Approach](../designs/cowos-platform-v1.md)). The pack does not record further reasons for one server over the container design.

## Consequences

- **Good:** one deploy per release; one server to patch; a new tenant is a database row; tenant websites stay up on CloudFront if the app server is down.
- **Bad / accepted trade-offs:** an app server outage takes down the admin portals, booking app and API for every tenant, and deploys may cause a few minutes of downtime (R28). A cross-tenant leak in the shared database is a high-impact risk (R3). Noisy neighbours are mitigated by per-tenant rate limits and static sites on the CDN. The self-hosted Seq log server also runs on this server, which needs a larger instance, and its events are lost if the server is replaced (D17).
- **Follow-ups:** the availability target and deploy downtime (OQ25); charging for a dedicated cell (OQ20); the database tenancy strategy (D6); re-check the cost figures for one app server (00 §C2).

## References

- [00 §C2, §3, Q6](../requirements/00-start-here.md); [pack 13](../requirements/13-risks-open-questions-decisions.md) D2, D6, D17, R2, R3, R22, R28, OQ20, OQ25
- [Design doc](../designs/cowos-platform-v1.md): Constraints, Pricing and Billing Rule #11, "What the revision replaces", Recommended Approach
- [Original brief §6](../original-brief.md); [ADR-0001](0001-commercial-model.md)

## History

- 2026-10-30: pack v0.1 recommends (b), hybrid-ready, over the brief's one EC2 per tenant ([HANDOFF §2](../archive/HANDOFF-2026-10-30.md)). D2 is still Proposed at handoff.
- v0.2 (date not recorded): services designed as containers on ECS Fargate.
- 2026-11-04: product owner decides (b) on one app server plus managed PostgreSQL, with tenant websites on S3 + CloudFront (Rule #11).
