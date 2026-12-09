# Sprint 2 · Prototypes: tenant website themes, marketing site and Super Admin; owner signs off all prototypes

> Dates: 2026-12-28 to 2027-01-08 · Planning: 2026-12-28 · Demo: 2027-01-08 · Status: Planned · [All sprints](../README.md)

## Goal

Prototypes: tenant website themes, marketing site and Super Admin; owner signs off all prototypes.

## How the prototypes are made [assumed; owner to confirm at planning]

Same as [Sprint 1](../sprint-01/README.md): working sites, not screens (product owner, 2026-12-09). Each prototype behaves like the real site, with every launch feature working against mock data.

- React + TypeScript web apps with no real backend, one folder per app under `prototypes/`, following [DESIGN.md](../../../DESIGN.md).
- They use the same mock data layer as the Sprint 1 prototypes, so the tenant website shows the space, products, seat photos and branding set in Tenant Admin, and "Book now" opens the working booking app. A rebrand in Tenant Admin changes the website in all five themes.
- The marketing site's sign-up start leads into the working onboarding wizard. Super Admin shows the tenants, plans and billing created by the mock data, and its actions (verify a tenant, issue an offer code, raise an invoice) change what Tenant Admin shows.
- Payment, OTP, email, SMS and QR scanning stay simulated.

## Committed

| Item | What | Features | Who | Status |
|------|------|----------|-----|--------|
| P3 | **Tenant website prototype** (`abc.sites.scrimpifysoftware.com`): one sample space rendered in each of the five themes, Loft, Metro, Courtyard, Campus and Suite, with the brand changes from P1 applied; home, products, locations, seat photos, contact and "Book now" into the booking app | [F03](../../requirements/features/F03-website-themes-and-builder.md), [F04](../../requirements/features/F04-publishing-and-domains.md) | to assign | Not started |
| P4 | **Marketing site prototype** (`cowos.scrimpifysoftware.com`): home, features, pricing page in plain words with no usage units, the "Need your own server and database?" line, Book a demo, sign-up start, help | [F01](../../requirements/features/F01-marketing-website.md), [F02](../../requirements/features/F02-sign-up-onboarding-and-verification.md) | to assign | Not started |
| P5 | **Super Admin prototype** (`ops.cowos.scrimpifysoftware.com`): SSPL sign-in, tenant list and detail, first-publish review queue and the manual verification flag, plan catalogue with add-ons, commercial settings, billing operations, offer codes, demo requests, support access, platform settings and feature flags | [F02](../../requirements/features/F02-sign-up-onboarding-and-verification.md), [F13](../../requirements/features/F13-plans-billing-and-metering.md), [F14](../../requirements/features/F14-dedicated-hosting.md), [F15](../../requirements/features/F15-super-admin-operations.md) | to assign | Not started |
| P6 | **Sign-off**: the product owner reviews all five prototypes against the Sprint 1 review notes and signs them off; agreed changes are written as change records before the build starts in Sprint 3 | – | to assign | Not started |

## Outside the code

- Sample content for the prototypes: the same coworking space as Sprint 1.
- The product owner's time for the sign-off on the last day.

## Demo (filled in at the end)

- **Accepted by the product owner:**
- **Rejected or changed:** (record each comment in [review-notes.md](review-notes.md))
- **Carried over to the next sprint, and why:**

## Notes
