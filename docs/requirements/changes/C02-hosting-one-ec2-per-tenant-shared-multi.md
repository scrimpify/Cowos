# C2. Hosting: one EC2 per tenant → shared multi-tenant platform on one app server (hybrid later) (decided, D2)

> Cowos requirements change record · decided, D2 · [All changes](README.md) · [Pack start](../00-start-here.md)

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
