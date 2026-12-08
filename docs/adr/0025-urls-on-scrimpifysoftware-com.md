# ADR-0025: Every Cowos URL is on `scrimpifysoftware.com`: apps under `cowos.`, tenants under `sites.` and `booking.`, a public `api.` host, test and prod

- **Status:** Accepted
- **Date:** 2026-12-08
- **Decided by:** product owner (SSPL)
- **Decision log:** D25 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Supersedes:** [ADR-0004](0004-domain-structure.md)

## Context

ADR-0004 (accepted 2026-12-08) put tenant sites on `<slug>.cowos.in` with the booking app at `/book`, and the admin portals on `cowosadmin.in`. Neither domain had been bought. The same day the product owner decided:
- Cowos uses the company domain `scrimpifysoftware.com` and no other.
- Apps are subdomains, not paths (`booking.`, `admin.`).
- The API gets its own host, because mobile apps may come later.
- There are only two environments, test and prod, with a `test.` prefix on every test host.

The constraints from ADR-0004 still apply:
- A wildcard certificate covers one level only.
- Tenant pages must never share a site with admin sessions.
- Most Indian registrars cannot CNAME the apex (00 §C5, R6).

The full design is [docs/designs/2026-12-08-urls-and-domains.md](../designs/2026-12-08-urls-and-domains.md).

## Options considered

1. **Keep ADR-0004** (`cowos.in` + `cowosadmin.in`, `/book`). Needs two domains bought; the owner chose the company domain instead.
2. **Company domain for SSPL apps, plus a second domain for tenant sites.** Strongest isolation of the company domain's reputation. The owner chose not to buy a second domain.
3. **Everything on `scrimpifysoftware.com`, with tenant content fenced in its own branches** (`sites.`, `booking.`) that go on the Public Suffix List. No domain to buy; the company domain carries the tenants' reputation risk.

For the API:
1. **`api.` host only.** Every web app would call it cross-site: browsers block those cookies, tokens would sit in JavaScript, every custom domain would need a CORS entry, and the tenant could not be read from the host.
2. **Same-origin `/api` for web apps, plus an `api.` host for mobile apps and partners.** Same API on the same server.

## Decision

Option 3 with API option 2, chosen by the product owner on 2026-12-08.

| Surface | Production | Test |
|---------|------------|------|
| Marketing (help at `/help`, blog at `/blog`) | `cowos.scrimpifysoftware.com` | `test.cowos.scrimpifysoftware.com` |
| Tenant Admin | `admin.cowos.scrimpifysoftware.com` | `test.admin.cowos.scrimpifysoftware.com` |
| Super Admin (SSO + IP allowlist) | `ops.cowos.scrimpifysoftware.com` | `test.ops.cowos.scrimpifysoftware.com` |
| Public API (mobile, partners) | `api.cowos.scrimpifysoftware.com` | `test.api.cowos.scrimpifysoftware.com` |
| Webhooks | `hooks.cowos.scrimpifysoftware.com` | `test.hooks.cowos.scrimpifysoftware.com` |
| Status page | `status.cowos.scrimpifysoftware.com` | none |
| Widget script (Phase 2) | `cdn.cowos.scrimpifysoftware.com` | `test.cdn.cowos.scrimpifysoftware.com` |
| Custom-domain CNAME target | `edge.cowos.scrimpifysoftware.com` | `test.edge.cowos.scrimpifysoftware.com` |
| Email from SSPL / on a tenant's behalf | `mail.cowos.…` / `notify.cowos.…` | `test.mail.cowos.…` / `test.notify.cowos.…` |
| Tenant website | `<slug>.sites.scrimpifysoftware.com`, or `www.<domain>` | `test.<slug>.sites.scrimpifysoftware.com` |
| Booking app | `<slug>.booking.scrimpifysoftware.com`, or `booking.<domain>` | `test.<slug>.booking.scrimpifysoftware.com` |
| Web apps' API | same origin, `/api/*` | same origin, `/api/*` |

- The booking app owns its host: `/`, `/p/<product>`, `/checkout/<id>`, `/pass/<token>`, `/checkin/<door token>`, `/account`. On a website host, `/book/*` answers with a 301 to the booking host.
- The Tenant Admin domain screen keeps its two radio buttons (C29). Own domain: the Owner enters `www.<domain>`, and the booking app goes on `booking.<domain>`. A booking-only tenant connects `booking.<domain>` alone (answers OQ62).
- `sites.scrimpifysoftware.com` and `booking.scrimpifysoftware.com` go on the Public Suffix List. Every session cookie is `__Host-`. CSRF and Origin checks stay on every state-changing call (NFR-SEC-07).
- The company zone delegates `cowos.`, `sites.` and `booking.` to Route 53. The test account may change only `test.*` records.
- Test replaces the staging and dev environments.

## Consequences

- **Good:**
  - No domain to buy.
  - Tenant content never shares a site with admin sessions. With the Public Suffix List, sibling tenants are not same-site either.
  - Three wildcard certificates (`*.cowos`, `*.sites`, `*.booking`) cover every production platform host.
  - Web logins keep same-origin cookies, and mobile apps get a stable `api.` host from day one.
  - One environment fewer to run and pay for.
- **Bad / accepted trade-offs:**
  - **Reputation (R44):** a phishing tenant can get `scrimpifysoftware.com` flagged, which hits the company site as well. Mitigations as in R44.
  - Customers see "scrimpifysoftware" in tenant addresses that have no custom domain.
  - Each test tenant host needs its own certificate. Test DNS records live in the prod zones, behind a narrow IAM role.
  - Public Suffix List inclusion takes weeks; CSRF and Origin checks cover the gap.
  - Tenants with their own domain set up two CNAMEs (`www.` and `booking.`) instead of one.
- **Follow-ups:**
  - Delegate the three subzones and submit the Public Suffix List entries in Sprint 0 (14 §5).
  - Re-word every pack reference to `cowos.in`, `cowosadmin.in`, `/book` and staging (C31).

## References

- [Design: URLs and domains](../designs/2026-12-08-urls-and-domains.md)
- [C31](../requirements/changes/C31-all-urls-on-scrimpifysoftware-com.md), [C29](../requirements/changes/C29-domains-two-choices-in-tenant-admin-and.md), [C5](../requirements/changes/C05-domain-structure-fix-the-wildcard-certificate-trap.md)
- [08 §6 tenant resolution, §7 custom domains](../requirements/08-architecture.md); [07 NFR-SEC-07](../requirements/07-non-functional-requirements.md)
- [13 §1 R6, R44; §2 OQ7, OQ62; §3 D4, D25](../requirements/13-risks-open-questions-decisions.md)
- [ADR-0004](0004-domain-structure.md) (superseded), [ADR-0011](0011-mobile-strategy.md), [ADR-0015](0015-custom-domain-edge.md), [ADR-0024](0024-dedicated-hosting-add-on.md)

## History

- 2026-12-08: the product owner chose `scrimpifysoftware.com` for every surface, subdomains for apps, an `api.` host, and test and prod environments. Accepted; supersedes ADR-0004.
