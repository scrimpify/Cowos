# URLs and domains for Cowos apps and APIs

Status: approved by the product owner on 2026-12-08. Recorded as decision D25 ([ADR-0025](../adr/0025-urls-on-scrimpifysoftware-com.md)) and change [C31](../requirements/changes/C31-all-urls-on-scrimpifysoftware-com.md). It supersedes D4 / [ADR-0004](../adr/0004-domain-structure.md) (`cowos.in` + `cowosadmin.in`) and change C29's addresses. Cowos uses no `cowos.in`, `cowosadmin.in` or `cowos.site` address.

## Why

Every app, API, certificate, cookie, DNS record and email sender depends on the hostnames. The product owner decided to run every Cowos surface on the company domain `scrimpifysoftware.com` rather than buy new domains. It has two environments, test and prod, and a mobile app is possible later.

## Goals

- One domain, `scrimpifysoftware.com`, for every Cowos surface: SSPL's apps and APIs, and the sites of tenants with no domain of their own.
- Tenant content fenced off from the Cowos admin apps and from the company's own site and email.
- Subdomains, not paths, for each app (`admin.`, `booking.`), on the platform domain and on tenant domains.
- An API address that mobile apps and partners can call, without weakening web logins.
- Test and prod only, with a `test.` prefix on every test host.

## Non-goals

- A second domain for tenant sites. It was considered and set aside (see Approaches).
- White-label admin on tenant domains (still Phase 3).
- Native mobile apps. They come later; this design only reserves their API address.

## Anti-goals

- A tenant page that can read or overwrite admin or another tenant's login cookies.
- A certificate issued per production tenant on the platform domain.
- Test that can change production DNS records beyond its own `test.*` names.

## Approaches considered

| Option | What | Outcome |
|---|---|---|
| Keep D4 | `<slug>.cowos.in` + `/book`, admin on `cowosadmin.in` | Superseded: owner chose the company domain |
| A. Company domain for SSPL apps, second domain for tenant sites | `*.cowos.scrimpifysoftware.com` + `<slug>.<new-domain>` | Strongest isolation; owner chose not to buy a second domain |
| **B. Everything on `scrimpifysoftware.com`, tenant sites fenced in their own branches** | `sites.` and `booking.` branches on the Public Suffix List | **Chosen** |
| Paths (`/book`, `/admin`) | Booking and admin as paths | Owner prefers subdomains |
| API only on `api.`, web apps call it cross-site | Every app calls `api.cowos…` | Rejected: browsers block cross-site cookies (Safari by default), tokens would have to live in JavaScript, every custom domain would need a CORS entry, and the tenant could no longer be read from the host |
| **`api.` for mobile and partners, plus same-origin `/api` for web apps** | One API, two entry routes | **Chosen** |
| Test as `<slug>.test-sites…` | Separate branch per environment | Set aside: owner prefers `test.<slug>.sites…`; its costs are handled under Fencing and Certificates |

Accepted risk with option B (pack 13 R44): if a tenant publishes a phishing page, browser blocklists (Google Safe Browsing) may flag more than the one tenant host, up to `scrimpifysoftware.com`, which also carries the company site. Defences: verification and the automated content scan before go-live (FR-SA-010, FR-SA-010a), the blocked brand and phishing name list, fast unpublish (FR-SA-011), and blocklist monitoring with an alert to SSPL.

## The map

`<slug>` is the tenant's slug; `<domain>` is a domain the tenant owns.

### Production

| Surface | URL |
|---|---|
| Cowos marketing site | `cowos.scrimpifysoftware.com` |
| Help centre and blog | `cowos.scrimpifysoftware.com/help`, `cowos.scrimpifysoftware.com/blog` |
| Tenant Admin (front desk, check-in scan and door screen included) | `admin.cowos.scrimpifysoftware.com` |
| Super Admin (SSO + IP allowlist) | `ops.cowos.scrimpifysoftware.com` |
| Public API (mobile apps, partners) | `api.cowos.scrimpifysoftware.com` |
| Inbound webhooks (Razorpay, SES, SMS, WhatsApp) | `hooks.cowos.scrimpifysoftware.com` |
| Status page | `status.cowos.scrimpifysoftware.com` |
| Static scripts (Phase 2 booking widget) | `cdn.cowos.scrimpifysoftware.com` (e.g. `/widget.js`) |
| CNAME target for tenants' own domains | `edge.cowos.scrimpifysoftware.com` |
| Email to tenants from SSPL (sign-up, invoices, alerts) | `mail.cowos.scrimpifysoftware.com` |
| Email to customers on a tenant's behalf | `notify.cowos.scrimpifysoftware.com` (display name is the tenant, Reply-To the tenant's email) |
| Tenant website, no own domain | `<slug>.sites.scrimpifysoftware.com` |
| Tenant booking app, no own domain | `<slug>.booking.scrimpifysoftware.com` |
| Tenant website, own domain | `www.<domain>` (apex forwards to `www` at the registrar, C5) |
| Tenant booking app, own domain | `booking.<domain>` (CNAME to the edge target) |

### Test

Every host takes a `test.` prefix: `test.cowos…`, `test.admin.cowos…`, `test.ops.cowos…`, `test.api.cowos…`, `test.hooks.cowos…`, `test.cdn.cowos…`, `test.edge.cowos…`, `test.mail.cowos…`, `test.notify.cowos…`, `test.<slug>.sites…` and `test.<slug>.booking…`. There is no test status page.

Test is `noindex` everywhere and never messages real customers (Razorpay test mode, sandbox messaging). It replaces the pack's separate staging and dev environments: every "staging" step (deploys, end-to-end tests, the billing fixture month, story acceptance) runs on test.

## Paths inside the booking app

The booking app owns its whole host, so its routes have no `/book` prefix:

| Page | Path on the booking host |
|---|---|
| Home (spaces and products) | `/` |
| Product | `/p/<product-slug>` |
| Checkout | `/checkout/<booking id>` |
| Desk pass (from messages) | `/pass/<opaque token>` |
| Self check-in from a door poster or screen QR (C28) | `/checkin/<door token>` |
| Customer account | `/account` |

- `/book` and `/book/*` on a tenant's website host answer with a 301 to the same path on its booking host, so links and buttons written as `…/book` keep working.
- The theme's "Book now" buttons link to the booking host.
- The door screen a tablet opens (C28) is a Tenant Admin page: `admin.cowos.scrimpifysoftware.com/door/<device link>`.
- Tenant Admin routes have no `/admin` prefix either (for example `admin.cowos…/check-ins/scan`).

## How the API is reached

One API (the modular monolith in pack 08 §2), with two entry routes that CloudFront forwards to the same app server:

| Caller | Address | Auth |
|---|---|---|
| Tenant Admin in the browser | `admin.cowos…/api/v1/admin/…` | Host-only session cookie |
| Super Admin in the browser | `ops.cowos…/api/v1/ops/…` | Host-only session cookie |
| Booking app in the browser | `<booking host>/api/v1/public/…` | Host-only customer cookie; tenant read from the host |
| Mobile apps and partners | `api.cowos…/v1/…` | Bearer tokens; tenant read from a token claim |
| Webhook providers | `hooks.cowos…/<provider>` | Provider signature check |

- Same-origin `/api` keeps the existing design: no CORS, cookies per host, and the tenant taken from the host verified at the edge (08 §6).
- The `api.` host carries no cookies and accepts only bearer tokens.
- How requests on `api.` are metered is open (13 OQ66). Request metering reads CloudFront logs and maps each request's host to a tenant (08 §4.1, R22), and the `api.` host maps to none. There is no `api.` traffic until mobile apps or partners use it.
- Dedicated cells (Phase 2, D24): the edge routes a tenant's hosts to its cell's origin, and `api.` and `hooks.` route by the tenant in the token or payload, using the tenant catalog.

## Fencing tenant content

- **Public Suffix List:** submit `sites.scrimpifysoftware.com` and `booking.scrimpifysoftware.com`. Browsers then treat each `<slug>.sites…` as its own site, so a tenant page cannot set cookies on `.scrimpifysoftware.com` or `.cowos.scrimpifysoftware.com`, and sibling tenants are not same-site. Inclusion takes weeks and needs `_psl` TXT records: start in Sprint 0.
- **Cookies:** every session and auth cookie on every Cowos host is a `__Host-` cookie (Secure, Path=/, no Domain). State-changing calls still check a CSRF token and the Origin header (NFR-SEC-07), which covers the weeks before the Public Suffix List takes effect. The `__Host-` rule is required, not optional: `test.<slug>.sites…` and `<slug>.sites…` are the same site, and `__Host-` cookies stop a test page from reading or overwriting production cookies.
- **Separate branches for tenant content:** SSPL's apps live under `cowos.`; tenant content lives only under `sites.` and `booking.`. Nothing tenant-supplied is served from a `cowos.` host. Tenant media is served from `/media/*` on the tenant's own hosts.
- **Company site and email untouched:** `scrimpifysoftware.com`, `www.` and the company MX records are not changed. Cowos email goes from `mail.cowos…` and `notify.cowos…`, each with its own SPF, DKIM, DMARC and custom MAIL FROM, so neither affects company mail reputation or the other.

## Certificates

| Certificate | Covers |
|---|---|
| Prod SSPL apps | `cowos.scrimpifysoftware.com`, `*.cowos.scrimpifysoftware.com` |
| Prod tenant sites | `*.sites.scrimpifysoftware.com` |
| Prod tenant booking | `*.booking.scrimpifysoftware.com` |
| Test SSPL apps | the `test.*.cowos…` names listed explicitly |
| Test tenant hosts | One managed certificate per test tenant host (`test.<slug>.sites…`, `test.<slug>.booking…`), issued by the same automation as custom domains (08 §7, D15) |
| Custom domains | Per domain, as before (08 §7) |

## DNS

- The company zone `scrimpifysoftware.com` delegates three subzones to Route 53 in the prod AWS account: `cowos.`, `sites.` and `booking.`.
- Prod uses wildcard records (`*.sites`, `*.booking`) pointing at the tenant CloudFront distribution.
- Test tenant hosts sit inside the prod zones, so they need explicit records; otherwise a DNS wildcard would send them to prod.
- The test account gets an IAM role that may change only record names matching `test.*` in those zones. Route 53 IAM conditions on normalized record names make this possible.

## Tenant Admin domain screen (C29, kept)

The two radio buttons stay:
- **Use a Cowos address** (the default) shows `<slug>.sites.scrimpifysoftware.com` and `<slug>.booking.scrimpifysoftware.com`.
- **Use my own domain:** the Owner enters the website address (for example `www.acmehub.in`). The booking app goes on `booking.` of the same domain (`booking.acmehub.in`), with DNS steps for both CNAMEs.
- **Booking-only tenants** (website elsewhere) connect only `booking.<domain>`, which serves the booking app at its root. This answers 13 OQ62.
- The Cowos addresses keep working, and are always shown; once a custom domain is live they answer with a 301 to it (08 §7.2).

## Tenant slugs

Reserved, so they can't be tenant slugs: `www`, `test`, `app`, `api`, `admin`, `ops`, `hooks`, `mail`, `notify`, `edge`, `cdn`, `media`, `static`, `status`, `help`, `blog`, `support`, `book`, `booking`, `sites`, `cowos`, `scrimpify` and similar (FR-SA-041).

## Left to the builder

- How the custom-domain flow is exercised on test. My call: use SSPL-owned throwaway hostnames, not real tenant domains.
- Versioning beyond `/v1` on `api.`.
