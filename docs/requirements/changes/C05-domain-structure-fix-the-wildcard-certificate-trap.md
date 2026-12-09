# C5. Domain structure: fix the wildcard certificate trap and isolate tenant sites from the admin domain

> Cowos requirements change record · original recommendation, pack v0.1 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Original:** `<tenant>.cowos.in` for website, `booking.<tenant>.cowos.in` for booking.

**Problems:**
- A wildcard certificate `*.cowos.in` covers one level only. `booking.acme.cowos.in` is two levels deep, so every tenant needs its own certificate. That is avoidable.
- If tenant sites (which display tenant-supplied content) share the parent domain with the admin portal (`app.cowos.in`), a compromised or malicious tenant page can set cookies for `.cowos.in` (cookie tossing) and attack admin sessions. GitHub serves user pages from `github.io` instead of `github.com` for this reason.

> **Amended 2026-12-08 (C29, D4 decided):** tenant sites moved to `<slug>.cowos.in` with the booking app at `/book`, and Tenant Admin and Super Admin moved to a separate admin domain, `cowosadmin.in`. The table below is the v0.1 recommendation, kept for the record.

> **Amended by C31 (2026-12-08, D25):** every Cowos URL is on `scrimpifysoftware.com`: SSPL apps under `cowos.scrimpifysoftware.com`, tenant sites at `<slug>.sites.scrimpifysoftware.com` and booking at `<slug>.booking.scrimpifysoftware.com`. `cowos.in`, `cowosadmin.in` and `cowos.site` are not used. The apex-domain guidance below still applies.

**Better:**

| Surface | Platform domain (no custom domain) | Tenant's own domain |
|---------|-------------------------------------|---------------------|
| Cowos marketing | `cowos.in` | n/a |
| Tenant Admin Portal | `app.cowos.in` | n/a (white-label admin is Phase 3) |
| Super Admin Portal | `ops.cowos.in` (SSO + IP allowlist) | n/a |
| Tenant website | `acme.cowos.site` | `www.acmecowork.com` (apex redirects to www) |
| Tenant booking app | `acme.cowos.site/book` | `book.acmecowork.com` (CNAME), or `www.acmecowork.com/book` |
| API | Same origin as the page: `/api/*` routed by CloudFront | Same origin: `/api/*` |

- One wildcard certificate `*.cowos.site` covers every tenant that has no domain.
- Path-based `/book` on the platform domain means one hostname, one cert, one cookie scope, and the booking app inherits the website's SEO authority.
- On a custom domain, the tenant chooses `book.<domain>` (matches the Directoo pattern and works best for tenants who keep their existing website) or `/book` on the same host.
- Apply to add `cowos.site` to the Public Suffix List so browsers treat each tenant subdomain as a separate site for cookies.

**Apex domain trap (India specific):** Most Indian tenants buy domains from GoDaddy, Hostinger or BigRock, whose DNS does not support CNAME/ALIAS at the apex (`acmecowork.com`). CloudFront has no fixed IP by default. Recommended handling: the site runs on `www`, and the tenant sets up the registrar's free "domain forwarding" from apex to `www` (we show step-by-step guides per registrar). Option for later: offer static anycast IPs for apex A records (CloudFront Anycast Static IPs or Global Accelerator) if demand justifies the cost. There are no paid tiers to reserve it for (D1).

Affects: 06 Flows, 08 Architecture, 09 Data model (Domain).
