# C29. Domains: two choices in Tenant Admin, and Cowos addresses on `cowos.in` (added 2026-12-08, v0.7)

> Cowos requirements change record · added 2026-12-08, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

> **Amended by [C31](C31-all-urls-on-scrimpifysoftware-com.md) (2026-12-08, D25):** the two radio buttons stay, but every address moves to `scrimpifysoftware.com`: the Cowos address is `<slug>.sites.scrimpifysoftware.com` with the booking app at `<slug>.booking.scrimpifysoftware.com` (never `/book`); on the tenant's own domain the booking app is `booking.<domain>`; the admin portals are `admin.cowos.scrimpifysoftware.com` and `ops.cowos.scrimpifysoftware.com`. `cowos.in` and `cowosadmin.in` are not used. The text below is kept for the record.

**Request (2026-12-08):** the Tenant Admin domain screen has only two radio buttons: "your own domain", where the Owner enters the address, or Cowos, which gives addresses like `abc.cowos.in` and `abc.cowos.in/book`.

**What the pack now says (decided 2026-12-08, D4):**
- **Two radio buttons (FR-TA-050).** **Use a Cowos address** (the default): the website at `<slug>.cowos.in` and the booking app at `<slug>.cowos.in/book`. **Use my own domain:** the Owner enters the address (for example `www.acmehub.in`) and gets the DNS steps (FR-TA-051). The Cowos address keeps working in both cases and is always shown.
- **The booking app is always at `/book`.** On the Owner's own domain it is at `<entered address>/book`, the same pattern as the Cowos address. The separate choice between `book.<domain>` and `<domain>/book` is removed (FR-TA-053). A booking-only tenant, whose website is elsewhere, enters a subdomain such as `book.acmehub.in`, which then serves the booking app [proposed] (FR-EM-001, 13 OQ62).
- **Tenant sites move to `cowos.in`; the admin portals move off it.** Tenant Admin and Super Admin move to a separate admin domain `cowosadmin.in` (`app.cowosadmin.in` and `ops.cowosadmin.in`, named on 2026-12-08), so a tenant page can never reach an admin session. `cowos.in` keeps the marketing site, and its apex holds no signed-in session [proposed].
- **Safeguards between tenants.** Tenant hosts on `cowos.in` are the same site for the browser, so the booking app uses host-only `__Host-` cookies and checks a CSRF token and the Origin header on every call that changes data (NFR-SEC-07). Slugs that clash with platform hosts (`www`, `app`, `ops`, `api`, `admin`, `mail`, `notify`, `edge`, `book`, `help`, `blog`, `status` and similar) are reserved (FR-SA-041).
- **One wildcard certificate `*.cowos.in`** covers every Cowos address; `abc.cowos.in` is one level deep, so the wildcard covers it.
- **Accepted risk (13 R44).** If a tenant site is flagged for phishing or spam, the flag can cover `cowos.in` and so the marketing site. Tenant emails go from a separate sending subdomain, `notify.cowos.in` (11 §5).

This replaces the v0.1 recommendation in C5 (tenant sites on a separate `cowos.site`, admin on `cowos.in`), and drops the plan to add `cowos.site` to the Public Suffix List.

Affects: 04 SRS (FR-TA-050, FR-TA-051, FR-TA-053, FR-EM-001, FR-MW-012, FR-SA-041), 05 stories (US-3.1, US-3.3 and the settings and DNS-check stories), 06 flows, 07 (NFR-SEC-07), 08 §3, §6, §7, 11 §5, 13 (D4, OQ7, R44, OQ62), 14 §5, ADR-0004, design doc "Revision 4" (RV4-7).
