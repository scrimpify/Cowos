# C31. All URLs on `scrimpifysoftware.com`, booking and admin as subdomains, a public API host, test and prod (added 2026-12-08, v0.7)

> Cowos requirements change record · added 2026-12-08, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-08):** "the domain we will use is scrimpifysoftware.com"; "I like booking., admin. instead /booking, /admin"; "we will have only two envs, test and prod"; "we might do mobile apps in future so lets make api separate"; test hosts as `test.acme.sites.scrimpifysoftware.com`; "no cowos.in at all".

**What the pack now says (decided 2026-12-08, D25; supersedes D4):**
- **One domain.** Every Cowos surface is on `scrimpifysoftware.com`. Cowos uses no `cowos.in`, `cowosadmin.in` or `cowos.site` address, and SSPL buys no domain for Cowos.
- **SSPL's apps under `cowos.`:**
  - marketing at `cowos.scrimpifysoftware.com`, with `/help` and `/blog`
  - Tenant Admin at `admin.cowos.scrimpifysoftware.com`
  - Super Admin at `ops.cowos.scrimpifysoftware.com`
  - public API at `api.cowos.scrimpifysoftware.com`
  - webhooks at `hooks.cowos.scrimpifysoftware.com`
  - status page at `status.cowos.scrimpifysoftware.com` (NFR-AV-07)
  - widget script at `cdn.cowos.scrimpifysoftware.com` (FR-EM-004)
  - custom-domain CNAME target at `edge.cowos.scrimpifysoftware.com`
  - SSPL email from `mail.cowos.scrimpifysoftware.com`, and customer email on a tenant's behalf from `notify.cowos.scrimpifysoftware.com` (11 §5)
- **Tenant hosts:**
  - website at `<slug>.sites.scrimpifysoftware.com`, booking app at `<slug>.booking.scrimpifysoftware.com`
  - on the tenant's own domain: `www.<domain>` and `booking.<domain>`
  - the booking app is always a subdomain, never `/book`
  - `/book/*` on a website host answers with a 301 to the booking host
- **Booking app paths:** `/`, `/p/<product>`, `/checkout/<id>`, `/pass/<token>`, `/checkin/<door token>` (FR-BA-048), `/account`. The door screen is `admin.cowos…/door/<device link>` (FR-TA-096b).
- **Tenant Admin domain screen (FR-TA-050, FR-TA-051, FR-TA-053):**
  - the two radio buttons from C29 stay
  - "Use a Cowos address" shows the `sites.` and `booking.` addresses
  - "Use my own domain" takes `www.<domain>` and puts the booking app on `booking.<domain>`
  - a booking-only tenant connects `booking.<domain>` alone, served at its root (FR-EM-001; answers 13 OQ62)
- **API:**
  - web apps call `/api` on their own host, as before (08 §6)
  - mobile apps and partners call `api.cowos…` with bearer tokens, and the tenant is read from a token claim
  - webhooks arrive on `hooks.cowos…`
- **Fencing tenant content (NFR-SEC-07):**
  - `sites.scrimpifysoftware.com` and `booking.scrimpifysoftware.com` go on the Public Suffix List
  - every session cookie is `__Host-`
  - CSRF and Origin checks stay on calls that change data
  - the company site and mail on `scrimpifysoftware.com` are untouched
- **Environments: test and prod only.**
  - Every test host takes a `test.` prefix (`test.admin.cowos…`, `test.<slug>.sites…`, `test.<slug>.booking…`).
  - Test replaces staging and dev: deploys, end-to-end tests, the billing fixture month and story acceptance run on test.
  - AWS accounts: `prod`, `test`, `backup`, `security/logs`.
- **Reserved slugs (FR-SA-041):** `www`, `test`, `app`, `api`, `admin`, `ops`, `hooks`, `mail`, `notify`, `edge`, `cdn`, `media`, `static`, `status`, `help`, `blog`, `support`, `book`, `booking`, `sites`, `cowos`, `scrimpify` and similar.
- **Accepted risk (13 R44):** a phishing or spam tenant site can get `scrimpifysoftware.com` flagged, which affects the company site too.

This replaces the addresses in C5 and C29 (C29's two radio buttons stay) and ADR-0004. The full design is [docs/designs/2026-12-08-urls-and-domains.md](../../designs/2026-12-08-urls-and-domains.md).

Affects:
- 00 (Q13, §3)
- 04 SRS (FR-TA-050 to FR-TA-055, FR-EM-001, FR-EM-004, FR-MW-012, FR-SA-041)
- features F01, F03, F04, F06, F07, F16
- 05 stories, 06 flows
- 07 (NFR-SEC-07, NFR-AV-07)
- 08 §3, §6, §7, §9, §10, CI/CD and accounts
- 09 (Domain)
- 10 API (routes)
- 11 §5
- 12, 13 (D4, D25, OQ7, OQ62, R44), 14 §5
- BACKLOG, sprint plans
- ADR-0004, ADR-0015, ADR-0025
- design doc "Revision 4" (RV4-7)
