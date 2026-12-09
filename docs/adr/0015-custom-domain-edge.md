# ADR-0015: Custom domains run on CloudFront SaaS Manager, subject to a sprint-0 spike

- **Status:** Proposed
- **Date:** 2026-10-30 (proposed in pack v0.1)
- **Decided by:** not yet
- **Decision log:** D15 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** End of sprint 0

## Context

Tenants publish on their own domain with automatic SSL, or on a platform subdomain (original brief §5, [ADR-0004](0004-domain-structure.md)). The edge must route each host to its tenant, live site version and state, and the pack wants a rollback to be live within 60 seconds (FR-TA-044). The routing design reads a host table in CloudFront KeyValueStore from a viewer-request CloudFront Function (08 §6).

Scale used for sizing: 500 to 1,500 tenants by year 3 (00 Q6); the spike checks quotas for 1,500 hosts (08 §7.1). Risk R7 is custom-domain SSL at scale (quotas, issuance failures).

## Options considered

From 08 §7.1:

1. **A. CloudFront SaaS Manager (multi-tenant distribution).** One multi-tenant distribution template; each tenant domain is a "distribution tenant" with a CloudFront-managed ACM certificate, validated once the tenant's CNAME points at the distribution. Pros: AWS-native, managed certificate issuance and renewal, scales to many domains, one shared config. Con: a newer service (launched 2025); support for CloudFront Functions and KeyValueStore on distribution tenants is unconfirmed.
2. **B. One CloudFront distribution and ACM certificate per tenant**, created by Terraform or API. Pro: well understood. Cons: distribution and certificate quotas need raising, slow propagation, config drift across hundreds of distributions.
3. **C. Self-managed TLS edge:** Caddy (on-demand TLS with Let's Encrypt) or Envoy with cert-manager, behind an NLB with static IPs. Pros: full control; static IPs make apex A records possible. Cons: SSPL operates a TLS edge (patching, scaling, Let's Encrypt rate limits, DDoS) and loses CloudFront caching unless chained.

Eng review R5 also looked at routing without KeyValueStore, by a distribution-tenant origin-path parameter. It was not chosen because publish and rollback would wait on tenant updates, likely minutes, breaking the 60-second rollback.

## Decision

Recommended: option A, CloudFront SaaS Manager, subject to a 3-day time-boxed sprint-0 spike. This is not yet approved by the product owner, and D15 stays Proposed until the spike passes (08 §7.1).

The spike passes only if it proves all four (eng review R5, answered 2026-11-03):
1. A viewer-request CloudFront Function reading KeyValueStore works on distribution tenants.
2. Managed certificates issue within 30 minutes of the CNAME pointing at the distribution.
3. Quotas fit 1,500 hosts (tenants per distribution, KVS size).
4. Cost per tenant is recorded.

If any criterion fails, fall back to option C, the Caddy on-demand TLS edge. Platform subdomains use wildcard ACM certificates on the same tenant-facing setup: `*.sites.scrimpifysoftware.com` and `*.booking.scrimpifysoftware.com` since D25 ([ADR-0025](0025-urls-on-scrimpifysoftware-com.md)). Test tenant hosts (`test.<slug>.sites…`, `test.<slug>.booking…`) get managed certificates through the same per-domain path as custom domains.

## Consequences

- **Good:** if the spike passes, certificates are issued and renewed by AWS, and the 60-second rollback through KeyValueStore is kept (eng review R5).
- **Bad / accepted trade-offs:** about 3 days of DevOps time in sprint 0 (eng review R5). If the spike fails, SSPL operates its own TLS edge, with the costs listed for option C.
- **Follow-ups:**
  - The spike is a sprint-0 exit item: "CloudFront multi-tenant routing spike passed or Caddy fallback chosen" (12 §1, §3 M0).
  - KeyValueStore use depends on the spike; otherwise the Caddy edge replaces it (11 §12).
  - Domain lifecycle, DNS checks and daily health checks are in 08 §7.2; apex domains are R6.

## References

- [08 §6 tenant resolution, §7 custom domains and SSL](../requirements/08-architecture.md)
- [11 §1, §12 CloudFront KeyValueStore](../requirements/11-integrations.md)
- [12 §1 Sprint 0, §3 M0](../requirements/12-release-plan.md)
- [13 §1 R6, R7; §3 D15](../requirements/13-risks-open-questions-decisions.md)
- [00 §1 Q6, §C5](../requirements/00-start-here.md)
- [Design doc](../designs/cowos-platform-v1.md): Engineering Review (2026-11-03), decision ledger R5 and failure modes table
- [ADR-0004](0004-domain-structure.md)

## History

- 2026-10-30: proposed in the pack v0.1 decision log: SaaS Manager, subject to a spike.
- 2026-11-03: Eng review R5 added the four pass criteria, the 3-day time box and Caddy as the named fallback; D15 stays Proposed until the spike passes.
