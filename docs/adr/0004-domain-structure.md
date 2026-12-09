# ADR-0004: Tenant sites live on `<slug>.cowos.in` with the booking app at `/book`; the admin portals move to `cowosadmin.in`

- **Status:** Superseded by [ADR-0025](0025-urls-on-scrimpifysoftware-com.md)
- **Date:** 2026-12-08 (proposed in pack v0.1 on 2026-10-30 with a different recommendation)
- **Decided by:** product owner (SSPL)
- **Decision log:** D4 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)

## Context

The original brief suggests `<tenant>.cowos.in` for the website and `booking.<tenant>.cowos.in` for the booking app when a tenant has no domain, and `booking.<tenantdomain>` when it has one, and asks for a recommended structure (original brief §5).

The pack records two problems with that structure (00 §C5):
- A wildcard certificate `*.cowos.in` covers one level only. `booking.acme.cowos.in` is two levels deep, so every tenant would need its own certificate.
- If tenant sites, which show tenant-supplied content, share the parent domain with the admin portal (`app.cowos.in`), a compromised or malicious tenant page can set cookies for `.cowos.in` (cookie tossing) and send same-site requests to admin sessions.

On 2026-12-08 the product owner asked for a Tenant Admin domain screen with only two choices: the tenant's own domain, or a Cowos address `abc.cowos.in` with the booking app at `abc.cowos.in/book` ([00 §C29](../requirements/00-start-here.md)).

A further constraint: most Indian tenants buy domains from registrars (GoDaddy, Hostinger, BigRock) whose DNS cannot CNAME the apex, and CloudFront has no fixed IP by default (00 §C5, R6).

## Options considered

1. **As in the brief:** `<tenant>.cowos.in` and `booking.<tenant>.cowos.in`. Cons: one certificate per tenant, and tenant pages share a parent domain with the admin portal (00 §C5).
2. **Separate tenant domain with a `/book` path:** tenant sites on `<slug>.cowos.site`, booking app at `<slug>.cowos.site/book`, admin on `cowos.in`. The v0.1 to v0.7 recommendation. Keeps tenant content off the admin and marketing domain, but the tenant's address doesn't carry the Cowos brand name.
3. **`<slug>.cowos.in` with `/book`, admin on `cowos.in`, with safeguards** (locked-down cookies, CSRF tokens, Origin checks). Simplest for users; tenant pages stay same-site with Tenant Admin, so it carries the most risk.
4. **`<slug>.cowos.in` with `/book`, admin portals moved to a separate admin domain (`cowosadmin.in`).** Tenant sites can never reach admin sessions; tenant sites still share `cowos.in` with the marketing site.

## Decision

Option 4, chosen by the product owner on 2026-12-08.

| Surface | Platform address | Tenant's own domain |
|---------|------------------|---------------------|
| Marketing | `cowos.in` | n/a |
| Tenant Admin | `app.cowosadmin.in` | n/a (white-label admin is Phase 3) |
| Super Admin | `ops.cowosadmin.in` (SSO + IP allowlist) | n/a |
| Tenant website | `<slug>.cowos.in` | the address the tenant enters, e.g. `www.<domain>`; apex redirects to `www` |
| Booking app | `<slug>.cowos.in/book` | `<entered address>/book`; for a booking-only tenant, the entered address (e.g. `book.<domain>`) serves the booking app [proposed] |
| API | same origin, `/api/*` | same origin, `/api/*` |

- The Tenant Admin domain screen has exactly two radio buttons: **Use my own domain** (enter the address) and **Use a Cowos address** (`<slug>.cowos.in` and `<slug>.cowos.in/book`) (FR-TA-050, FR-TA-051). The separate choice of `book.<domain>` or `<domain>/book` is removed (FR-TA-053).
- One wildcard certificate `*.cowos.in` covers every tenant without its own domain; `abc.cowos.in` is one level deep, so the wildcard covers it.
- Tenant booking sessions use host-only `__Host-` cookies, so one tenant's page can't set or overwrite another tenant's cookies, and state-changing booking API calls check a CSRF token and the Origin header, because sibling tenant hosts are same-site (NFR-SEC-07).
- The `cowos.in` apex (marketing) holds no signed-in session; sign-up hands over to `app.cowosadmin.in` [proposed].
- Slugs that clash with platform hosts are reserved (`www`, `app`, `ops`, `api`, `admin`, `mail`, `notify`, `edge`, `book`, `help`, `blog`, `status` and similar, FR-SA-041).

## Consequences

- **Good:**
  - Tenants get a Cowos-branded address, and one simple choice in Tenant Admin.
  - Tenant content never shares a site with the admin portals, so cookie tossing and same-site requests can't reach Tenant Admin or Super Admin sessions.
  - One wildcard ACM certificate for all platform subdomains (08 §7.1); same-origin `/api` on every tenant host (08 §6).
  - The platform address stays available when a custom domain is live or broken (FR-TA-050, FR-TA-055).
- **Bad / accepted trade-offs:**
  - **Reputation:** if a tenant site is flagged for phishing or spam (for example by Google Safe Browsing or a domain blocklist), the flag can cover `cowos.in` and so the marketing site (R44). Mitigations: the automated content scan and verification (FR-SA-010, FR-SA-010a), fast unpublish (FR-SA-011), and tenant email sent from a separate sending subdomain.
  - Tenant hosts are same-site with each other, so the booking app depends on host-only cookies and CSRF checks rather than the browser's site boundary.
  - `cowos.in` can't go on the Public Suffix List, because its apex is the marketing site; the earlier plan to add `cowos.site` is dropped.
  - SSPL still buys two domains (`cowos.in` and `cowosadmin.in`).
  - Apex domains still need registrar forwarding to `www` (00 §C5, R6).
- **Follow-ups:** buy `cowos.in` and `cowosadmin.in` (14 §5); OQ62 (booking-only tenants on their own address).

## References

- [00 §C5, §C29](../requirements/00-start-here.md), 00 §1 Q13, 00 §3
- [08 §6 tenant resolution, §7 custom domains](../requirements/08-architecture.md)
- [07 NFR-SEC-07](../requirements/07-non-functional-requirements.md)
- [04 FR-TA-050 to FR-TA-055, FR-EM-001, FR-SA-041](../requirements/04-software-requirements-specification.md)
- [13 §1 R6, R44; §2 OQ7, OQ62; §3 D4](../requirements/13-risks-open-questions-decisions.md)
- [14 §5](../requirements/14-build-plan.md); [original brief §5](../original-brief.md)

## History

- 2026-10-30: pack v0.1 recommends option 2 (`<slug>.cowos.site` with `/book`, admin on `cowos.in`) (00 §C5).
- 2026-12-08: the product owner asks for `abc.cowos.in` and `abc.cowos.in/book` with two radio buttons, and chooses option 4: tenant sites on `cowos.in`, admin portals on a separate admin domain. Accepted.
- 2026-12-08: the product owner names the admin domain `cowosadmin.in` (OQ7 answered).
- 2026-12-08: superseded by [ADR-0025](0025-urls-on-scrimpifysoftware-com.md): every Cowos URL moves to `scrimpifysoftware.com`; `cowos.in` and `cowosadmin.in` are not used.
