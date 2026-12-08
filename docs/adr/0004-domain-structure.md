# ADR-0004: Tenant sites live on `<slug>.cowos.site` with the booking app at `/book`, apart from the `cowos.in` admin domain

- **Status:** Proposed
- **Date:** 2026-10-30 (first written in pack v0.1, change C5)
- **Decided by:** not yet
- **Decision log:** D4 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Sprint 0

## Context

The original brief suggests `<tenant>.cowos.in` for the website and `booking.<tenant>.cowos.in` for the booking app when a tenant has no domain, and `booking.<tenantdomain>` when it has one, and asks for a recommended structure (original brief §5).

The pack records two problems with that structure (00 §C5):
- A wildcard certificate `*.cowos.in` covers one level only. `booking.acme.cowos.in` is two levels deep, so every tenant would need its own certificate.
- If tenant sites, which show tenant-supplied content, share the parent domain with the admin portal (`app.cowos.in`), a compromised or malicious tenant page can set cookies for `.cowos.in` (cookie tossing) and attack admin sessions.

A further constraint: most Indian tenants buy domains from registrars (GoDaddy, Hostinger, BigRock) whose DNS cannot CNAME the apex, and CloudFront has no fixed IP by default (00 §C5, R6).

## Options considered

1. **As in the brief:** `<tenant>.cowos.in` and `booking.<tenant>.cowos.in`. Cons: one certificate per tenant, and tenant pages share a parent domain with the admin portal (00 §C5).
2. **Separate tenant domain with a `/book` path:** tenant sites on their own registrable domain (`cowos.site`), booking app at `<slug>.cowos.site/book`. One wildcard certificate `*.cowos.site` covers every tenant without a domain. One hostname means one cert and one cookie scope, and the booking app inherits the website's SEO authority (00 §C5).

## Decision

Recommended: option 2. This is not yet approved by the product owner.

| Surface | Platform domain | Tenant's own domain |
|---------|-----------------|---------------------|
| Marketing | `cowos.in` | n/a |
| Tenant Admin | `app.cowos.in` | n/a (white-label admin is Phase 3) |
| Super Admin | `ops.cowos.in` | n/a |
| Tenant website | `<slug>.cowos.site` | `www.<domain>`, apex redirects to `www` |
| Booking app | `<slug>.cowos.site/book` | `book.<domain>` (CNAME) or `www.<domain>/book`, the tenant's choice |
| API | same origin, `/api/*` | same origin, `/api/*` |

Why, as the pack gives it: it avoids per-tenant certificates for platform subdomains and keeps tenant content off the admin domain (00 §C5, NFR-SEC-07). `book.<domain>` matches the Directoo pattern and suits tenants who keep their existing website (00 §C5).

## Consequences

- **Good:**
  - One wildcard ACM certificate for all platform subdomains (08 §7.1).
  - Same-origin `/api` on every tenant host: no CORS, host-only cookies per tenant, simpler CSP (08 §6).
  - The platform URLs stay available even when a custom domain is live or broken (FR-TA-050; pack 05 stories on the settings page and the daily DNS check).
- **Bad / accepted trade-offs:**
  - SSPL buys and runs two domains instead of one (14 §5).
  - Apex domains need registrar forwarding to `www`, with step-by-step guides per registrar (00 §C5, 08 §7.2, R6). Static anycast IPs for apex A records are left for later, if demand justifies the cost.
- **Follow-ups:**
  - Buy `cowos.in` and `cowos.site` (14 §5: start week 1, due week 2). The final domains are still OQ7.
  - Apply to add `cowos.site` to the Public Suffix List (00 §C5).
  - Whether a limit on custom domains remains, and its number, is open (08 §7.2).
  - The custom-domain edge and certificates are D15 ([ADR-0015](0015-custom-domain-edge.md)).

## References

- [00 §C5](../requirements/00-start-here.md), 00 §1 Q13, 00 §3
- [08 §6 tenant resolution, §7 custom domains](../requirements/08-architecture.md)
- [07 NFR-SEC-07, NFR-SEO-02](../requirements/07-non-functional-requirements.md)
- [04 FR-TA-050, FR-EM-001](../requirements/04-software-requirements-specification.md)
- [13 §1 R6; §2 OQ7; §3 D4](../requirements/13-risks-open-questions-decisions.md)
- [14 §5](../requirements/14-build-plan.md)
- [Original brief §5](../original-brief.md)

## History

- 2026-10-30: Recommended in pack v0.1 (00 §C5), per the handoff note of that date.
